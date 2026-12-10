/**
 * submit-memory — Supabase Edge Function
 *
 * Public endpoint that accepts a full memory submission (multipart/form-data).
 * Uses the service-role key server-side so the anon key is never trusted for writes.
 *
 * Request body (multipart/form-data):
 *   submission  — JSON string with { about, memories, gift? }
 *   photos[]    — 0–10 image files (JPEG / PNG / WEBP, ≤5 MB each)
 *
 * Response (JSON):
 *   { success: true, submissionId: string }   on success
 *   { success: false, error: string }         on failure
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { corsHeaders } from "../_shared/cors.ts"
import { crypto } from "https://deno.land/std@0.168.0/crypto/mod.ts"

// ── Env vars (injected by Supabase, never exposed to frontend) ──────────────
const SUPABASE_URL            = Deno.env.get("SUPABASE_URL")!
const SERVICE_ROLE_KEY        = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
const ADMIN_EMAIL             = Deno.env.get("ADMIN_EMAIL") ?? ""   // used for extra validation

// ── Constants ───────────────────────────────────────────────────────────────
const MAX_PHOTOS          = 10
const MAX_PHOTO_BYTES     = 5 * 1024 * 1024    // 5 MB
const MAX_FIELD_LENGTH    = 2000               // generous cap on text fields
const ACCEPTED_MIME       = new Set(["image/jpeg", "image/png", "image/webp"])
const RATE_LIMIT_WINDOW   = 60_000            // 1 minute
const RATE_LIMIT_MAX      = 5                 // submissions per IP per window

// ── Simple in-memory rate limiter ────────────────────────────────────────────
// (Resets on cold start. For production, replace with Supabase KV / Redis.)
const rateMap = new Map<string, { count: number; resetAt: number }>()

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const entry = rateMap.get(ip)
  if (!entry || now > entry.resetAt) {
    rateMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW })
    return true
  }
  if (entry.count >= RATE_LIMIT_MAX) return false
  entry.count++
  return true
}

// ── Hash IP for privacy-safe storage ────────────────────────────────────────
async function hashIp(ip: string): Promise<string> {
  const buf = new TextEncoder().encode(ip)
  const digest = await crypto.subtle.digest("SHA-256", buf)
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2,"0")).join("")
}

// ── Input sanitization ───────────────────────────────────────────────────────
function sanitize(value: unknown, maxLen = MAX_FIELD_LENGTH): string | null {
  if (value === null || value === undefined || value === "") return null
  const str = String(value).trim()
  if (str.length === 0) return null
  return str.slice(0, maxLen)
}

// ── Validation ───────────────────────────────────────────────────────────────
interface SubmissionPayload {
  about:     Record<string, unknown>
  memories:  Record<string, unknown>
  gift?:     { type: string; data: unknown } | null
}

function validatePayload(raw: unknown): { valid: true; payload: SubmissionPayload } | { valid: false; error: string } {
  if (typeof raw !== "object" || raw === null) {
    return { valid: false, error: "submission must be a JSON object" }
  }
  const p = raw as Record<string, unknown>
  if (typeof p.about !== "object" || p.about === null) {
    return { valid: false, error: "about is required" }
  }
  const about = p.about as Record<string, unknown>
  const fullName = sanitize(about.fullName, 100)
  if (!fullName) return { valid: false, error: "full_name is required" }

  const email = sanitize(about.email, 200)
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { valid: false, error: "email format is invalid" }
  }

  if (typeof p.memories !== "object" || p.memories === null) {
    return { valid: false, error: "memories is required" }
  }

  const memories = p.memories as Record<string, unknown>
  if (!sanitize(memories.favouriteMemory)) {
    return { valid: false, error: "favourite_memory is required" }
  }

  if (p.gift !== undefined && p.gift !== null) {
    const gift = p.gift as Record<string, unknown>
    if (!["card","box","coupons","scrapbook"].includes(String(gift.type))) {
      return { valid: false, error: "gift.type must be card | box | coupons | scrapbook" }
    }
  }

  return { valid: true, payload: p as SubmissionPayload }
}

// ── Main handler ─────────────────────────────────────────────────────────────
serve(async (req: Request) => {
  // CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders })
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ success: false, error: "Method not allowed" }), {
      status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" },
    })
  }

  // Rate limiting
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown"
  if (!checkRateLimit(ip)) {
    return new Response(JSON.stringify({ success: false, error: "Too many requests. Please wait a moment." }), {
      status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
    })
  }

  try {
    // Parse multipart body
    const contentType = req.headers.get("content-type") ?? ""
    if (!contentType.includes("multipart/form-data")) {
      return new Response(JSON.stringify({ success: false, error: "Expected multipart/form-data" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      })
    }

    let formData: FormData
    try {
      formData = await req.formData()
    } catch {
      return new Response(JSON.stringify({ success: false, error: "Failed to parse form data" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      })
    }

    // Parse submission JSON field
    const submissionRaw = formData.get("submission")
    if (typeof submissionRaw !== "string") {
      return new Response(JSON.stringify({ success: false, error: "submission field is required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      })
    }

    let submissionJson: unknown
    try { submissionJson = JSON.parse(submissionRaw) }
    catch { return new Response(JSON.stringify({ success: false, error: "submission field must be valid JSON" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    }) }

    const validation = validatePayload(submissionJson)
    if (!validation.valid) {
      return new Response(JSON.stringify({ success: false, error: validation.error }), {
        status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" },
      })
    }
    const { payload } = validation
    const about    = payload.about    as Record<string, unknown>
    const memories = payload.memories as Record<string, unknown>

    // Collect photo files
    const photoFiles = formData.getAll("photos") as File[]
    if (photoFiles.length > MAX_PHOTOS) {
      return new Response(JSON.stringify({ success: false, error: `Maximum ${MAX_PHOTOS} photos allowed` }), {
        status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" },
      })
    }
    for (const f of photoFiles) {
      if (!ACCEPTED_MIME.has(f.type)) {
        return new Response(JSON.stringify({ success: false, error: `File "${f.name}" has unsupported type ${f.type}` }), {
          status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" },
        })
      }
      if (f.size > MAX_PHOTO_BYTES) {
        return new Response(JSON.stringify({ success: false, error: `File "${f.name}" exceeds 5 MB limit` }), {
          status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" },
        })
      }
    }

    // Collect photo metadata (captions, sort order) from form fields
    const captionsRaw = formData.get("captions")
    let captions: string[] = []
    if (captionsRaw) {
      try {
        const parsed = JSON.parse(String(captionsRaw))
        captions = Array.isArray(parsed) ? parsed : []
      } catch {
        return new Response(JSON.stringify({ success: false, error: "captions field must be a valid JSON array" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        })
      }
    }

    // Service-role client — bypasses RLS
    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
      auth: { persistSession: false },
    })

    // ── 1. Insert submission ─────────────────────────────────────
    const ipHash = await hashIp(ip)
    const { data: sub, error: subErr } = await supabase
      .from("submissions")
      .insert({
        full_name:  sanitize(about.fullName,  100)!,
        nickname:   sanitize(about.nickname,  50),
        phone:      sanitize(about.phone,     30),
        email:      sanitize(about.email,     200),
        birthday:   sanitize(about.birthday,  20),
        department: sanitize(about.department,100),
        address:    sanitize(about.address,   300),
        ip_hash:    ipHash,
      })
      .select("id")
      .single()

    if (subErr || !sub) {
      console.error("[submit-memory] insert submission:", subErr?.message)
      throw new Error("Failed to save submission")
    }
    const submissionId: string = sub.id

    // ── 2. Insert memory answers ─────────────────────────────────
    const MEMORY_KEYS: Record<string, string> = {
      favouriteMemory: "favourite_memory",
      threeWords:      "three_words",
      funniest:        "funniest_moment",
      willMiss:        "will_miss",
      wantedToTell:    "wanted_to_tell",
      advice:          "advice",
      neverForget:     "never_forget",
    }
    const memoryRows = Object.entries(MEMORY_KEYS)
      .map(([jsKey, dbKey]) => {
        const val = sanitize(memories[jsKey] as unknown)
        return val ? { submission_id: submissionId, question_key: dbKey, answer: val } : null
      })
      .filter(Boolean)

    if (memoryRows.length > 0) {
      const { error: memErr } = await supabase.from("submission_memories").insert(memoryRows)
      if (memErr) console.error("[submit-memory] insert memories:", memErr.message)
    }

    // ── 3. Upload photos to private bucket ───────────────────────
    for (let i = 0; i < photoFiles.length; i++) {
      const file = photoFiles[i]
      const ext  = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg"
      const path = `${submissionId}/photo_${i}.${ext}`

      const bytes = await file.arrayBuffer()
      const { error: storageErr } = await supabase.storage
        .from("memory-photos")
        .upload(path, bytes, { contentType: file.type, upsert: false })

      if (storageErr) {
        console.error(`[submit-memory] upload photo ${i}:`, storageErr.message)
        continue // non-fatal: skip this photo, continue
      }

      await supabase.from("submission_photos").insert({
        submission_id: submissionId,
        storage_path:  path,
        caption:       sanitize(captions[i] ?? "", 200) ?? "",
        sort_order:    i,
        file_size:     file.size,
        mime_type:     file.type,
      })
    }

    // ── 4. Save gift data if present ─────────────────────────────
    if (payload.gift?.type) {
      const giftDataJson = JSON.stringify(payload.gift.data ?? {})
      if (giftDataJson.length > 100_000) {
        return new Response(JSON.stringify({ success: false, error: "Gift data exceeds maximum allowed size" }), {
          status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" },
        })
      }
      await supabase.from("submission_gifts").insert({
        submission_id: submissionId,
        gift_type:     payload.gift.type,
        gift_data:     payload.gift.data ?? {},
      })
    }

    return new Response(JSON.stringify({ success: true, submissionId }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    })
  } catch (err) {
    console.error("[submit-memory] unhandled error:", (err as Error).message)
    return new Response(JSON.stringify({ success: false, error: "An unexpected error occurred. Please try again." }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    })
  }
})

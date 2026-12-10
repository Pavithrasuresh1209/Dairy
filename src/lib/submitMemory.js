/**
 * submitMemory — sends the full memory submission to the Edge Function.
 *
 * The Edge Function (server-side) uses the SERVICE ROLE key to write to
 * the database and upload photos to the private storage bucket.
 * No privileged key ever appears in this file.
 *
 * @param {{ about, memories, photos: Array<{file, caption}>, gift?: {type,data} }} payload
 * @returns {{ success: boolean, submissionId?: string, error?: string }}
 */
export async function submitMemory({ about, memories, photos, gift }) {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
  if (!supabaseUrl) {
    return { success: false, error: "Supabase URL is not configured. Set VITE_SUPABASE_URL in your .env file." }
  }

  const edgeFnUrl = `${supabaseUrl}/functions/v1/submit-memory`

  // Build the submission JSON (no File objects — those go as separate form fields)
  const submissionJson = JSON.stringify({
    about: {
      fullName:   about.fullName   || "",
      nickname:   about.nickname   || "",
      phone:      about.phone      || "",
      email:      about.email      || "",
      birthday:   about.birthday   || "",
      department: about.department || "",
      address:    about.address    || "",
    },
    memories: {
      favouriteMemory: memories.favouriteMemory || "",
      threeWords:      memories.threeWords      || "",
      funniest:        memories.funniest        || "",
      willMiss:        memories.willMiss        || "",
      wantedToTell:    memories.wantedToTell    || "",
      advice:          memories.advice          || "",
      neverForget:     memories.neverForget     || "",
    },
    gift: gift ?? null,
  })

  const form = new FormData()
  form.append("submission", submissionJson)

  // Append photo captions as a parallel JSON array
  const captions = photos.map(p => p.caption || "")
  form.append("captions", JSON.stringify(captions))

  // Append actual photo files
  for (const p of photos) {
    if (p.file instanceof File) {
      form.append("photos", p.file)
    }
  }

  let res
  try {
    res = await fetch(edgeFnUrl, {
      method: "POST",
      headers: {
        // The anon key is included so Supabase's gateway can route the request.
        // The Edge Function itself uses the service-role key (server-side only).
        "apikey": import.meta.env.VITE_SUPABASE_ANON_KEY || "",
      },
      body: form,
    })
  } catch (networkErr) {
    return { success: false, error: "Network error — please check your connection and try again." }
  }

  let json
  try { json = await res.json() }
  catch { return { success: false, error: "Unexpected response from server." } }

  if (!res.ok || !json.success) {
    return { success: false, error: json.error || `Server error (${res.status})` }
  }

  return { success: true, submissionId: json.submissionId }
}

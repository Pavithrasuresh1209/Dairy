/**
 * admin.js — Supabase Auth + admin data-fetching helpers.
 * The service-role key NEVER appears here. All writes go through the Edge Function.
 */

import { createClient } from '@supabase/supabase-js'

const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL
const supabaseAnon = import.meta.env.VITE_SUPABASE_ANON_KEY

function getClient() {
  if (!supabaseUrl || !supabaseAnon) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.')
  }
  return createClient(supabaseUrl, supabaseAnon)
}

export const MEMORY_LABELS = {
  favourite_memory: 'Favourite Memory',
  three_words:      'Three Words',
  funniest_moment:  'Funniest Moment',
  will_miss:        'Will Miss',
  wanted_to_tell:   'Wanted to Tell',
  advice:           'Advice',
  never_forget:     'Never Forget',
}

// ── Auth ─────────────────────────────────────────────────────────────────────

export async function adminSignIn(email, password) {
  const supabase = getClient()
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return { success: false, error: error.message }
  return { success: true, session: data.session, user: data.user }
}

export async function adminSignOut() {
  const supabase = getClient()
  await supabase.auth.signOut()
}

export async function getAdminSession() {
  const supabase = getClient()
  const { data: { session } } = await supabase.auth.getSession()
  return session
}

export function onAuthStateChange(callback) {
  const supabase = getClient()
  const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session)
  })
  return () => subscription.unsubscribe()
}

// ── Dashboard stats ───────────────────────────────────────────────────────────

export async function getDashboardStats() {
  const supabase = getClient()
  const [subRes, photoRes, giftRes] = await Promise.all([
    supabase.from('submissions').select('*', { count: 'exact', head: true }),
    supabase.from('submission_photos').select('*', { count: 'exact', head: true }),
    supabase.from('submission_gifts').select('*', { count: 'exact', head: true }),
  ])
  return {
    success: true,
    totalSubmissions: subRes.count ?? 0,
    totalPhotos:      photoRes.count ?? 0,
    totalGifts:       giftRes.count ?? 0,
  }
}

// ── Submissions list ──────────────────────────────────────────────────────────

export async function getSubmissions() {
  const supabase = getClient()
  const { data, error } = await supabase
    .from('submissions')
    .select(`
      id, full_name, nickname, email, department, submitted_at,
      submission_photos ( count ),
      submission_gifts  ( count )
    `)
    .order('submitted_at', { ascending: false })

  if (error) return { success: false, error: error.message, submissions: [] }

  const submissions = (data ?? []).map(s => ({
    id:          s.id,
    full_name:   s.full_name,
    nickname:    s.nickname,
    email:       s.email,
    department:  s.department,
    submitted_at: s.submitted_at,
    photoCount:  s.submission_photos?.[0]?.count ?? 0,
    giftCount:   s.submission_gifts?.[0]?.count  ?? 0,
  }))

  return { success: true, submissions }
}

// ── Single submission detail ──────────────────────────────────────────────────

export async function getSubmissionDetail(submissionId) {
  const supabase = getClient()

  const { data: sub, error: subErr } = await supabase
    .from('submissions').select('*').eq('id', submissionId).single()
  if (subErr) return { success: false, error: subErr.message }

  const { data: memories } = await supabase
    .from('submission_memories')
    .select('question_key, answer')
    .eq('submission_id', submissionId)
    .order('created_at', { ascending: true })

  const { data: photoRows } = await supabase
    .from('submission_photos')
    .select('id, storage_path, caption, sort_order, file_size, mime_type')
    .eq('submission_id', submissionId)
    .order('sort_order', { ascending: true })

  // Generate signed URLs (1 hour) — private bucket
  const photos = []
  for (const row of photoRows ?? []) {
    const { data: signed } = await supabase.storage
      .from('memory-photos')
      .createSignedUrl(row.storage_path, 3600)
    photos.push({ ...row, signedUrl: signed?.signedUrl ?? null })
  }

  const { data: giftRows } = await supabase
    .from('submission_gifts')
    .select('gift_type, gift_data, created_at')
    .eq('submission_id', submissionId)

  return { success: true, submission: sub, memories: memories ?? [], photos, gift: giftRows?.[0] ?? null }
}

// ── Delete submission ─────────────────────────────────────────────────────────

export async function deleteSubmission(submissionId) {
  const supabase = getClient()

  const { data: files } = await supabase.storage.from('memory-photos').list(submissionId)
  if (files && files.length > 0) {
    await supabase.storage.from('memory-photos').remove(files.map(f => `${submissionId}/${f.name}`))
  }

  const { error } = await supabase.from('submissions').delete().eq('id', submissionId)
  if (error) return { success: false, error: error.message }
  return { success: true }
}

// ── Export all — CSV ──────────────────────────────────────────────────────────

export async function exportSubmissionsCSV() {
  const supabase = getClient()
  const { data, error } = await supabase
    .from('submissions')
    .select(`id, full_name, nickname, email, phone, birthday, department, address, submitted_at,
             submission_memories ( question_key, answer )`)
    .order('submitted_at', { ascending: false })

  if (error) return { success: false, error: error.message }

  const headers = [
    'ID', 'Full Name', 'Nickname', 'Email', 'Phone', 'Birthday', 'Department', 'Address', 'Submitted At',
    ...Object.values(MEMORY_LABELS),
  ]

  const rows = (data ?? []).map(sub => {
    const memMap = Object.fromEntries((sub.submission_memories ?? []).map(m => [m.question_key, m.answer]))
    return [
      sub.id, sub.full_name, sub.nickname ?? '', sub.email ?? '', sub.phone ?? '',
      sub.birthday ?? '', sub.department ?? '', sub.address ?? '', sub.submitted_at,
      ...Object.keys(MEMORY_LABELS).map(k => memMap[k] ?? ''),
    ].map(v => `"${String(v).replace(/"/g, '""')}"`)
  })

  return { success: true, csv: [headers.map(h => `"${h}"`).join(','), ...rows.map(r => r.join(','))].join('\n') }
}

// ── Export single submission — plain text ─────────────────────────────────────

export async function exportSingleSubmission(submissionId) {
  const detail = await getSubmissionDetail(submissionId)
  if (!detail.success) return { success: false, error: detail.error }

  const { submission: s, memories, photos, gift } = detail
  const line = '─'.repeat(52)

  const parts = [
    `PAVI'S LITTLE BOOK OF US — Submission`,
    line,
    `Name:        ${s.full_name}${s.nickname ? ` (${s.nickname})` : ''}`,
    s.email      && `Email:       ${s.email}`,
    s.phone      && `Phone:       ${s.phone}`,
    s.birthday   && `Birthday:    ${s.birthday}`,
    s.department && `Department:  ${s.department}`,
    s.address    && `Address:     ${s.address}`,
    `Submitted:   ${new Date(s.submitted_at).toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' })}`,
    '',
    ...(memories.length > 0 ? [line, 'MEMORIES', line,
      ...memories.flatMap(m => [`${MEMORY_LABELS[m.question_key] ?? m.question_key}`, m.answer, '']),
    ] : []),
    ...(photos.length > 0 ? [line, `PHOTOS (${photos.length})`, line,
      ...photos.map((p, i) => `Photo ${i + 1}: ${p.caption || '(no caption)'}`),
      '',
    ] : []),
    ...(gift ? [line, `GIFT — ${gift.gift_type.toUpperCase()}`, line] : []),
  ].filter(Boolean).join('\n')

  return {
    success: true,
    text: parts,
    filename: `${s.full_name.replace(/\s+/g, '_')}_submission.txt`,
  }
}

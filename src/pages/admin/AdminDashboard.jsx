import { useEffect, useState, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LogOut, Trash2, Download, ChevronRight, Search, X, Eye,
  User, Mail, Phone, Calendar, Building, MapPin, Image, Gift,
  MessageSquare, AlertCircle, FileText, ArrowUpDown, Clock,
  ChevronLeft, Filter,
} from 'lucide-react'
import {
  adminSignOut, getDashboardStats, getSubmissions,
  getSubmissionDetail, deleteSubmission,
  exportSubmissionsCSV, exportSingleSubmission,
  MEMORY_LABELS,
} from '../../lib/admin'
import GiftPreview from '../../components/admin/GiftPreview'

// ── Utilities ─────────────────────────────────────────────────────────────────

function fmtDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function fmtDateTime(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function triggerDownload(content, filename, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType })
  const url  = URL.createObjectURL(blob)
  const a    = Object.assign(document.createElement('a'), { href: url, download: filename })
  document.body.appendChild(a)
  a.click()
  setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url) }, 100)
}

async function downloadPhotoBlob(signedUrl, filename) {
  try {
    const res  = await fetch(signedUrl)
    const blob = await res.blob()
    triggerDownload(blob, filename, blob.type)
  } catch {
    window.open(signedUrl, '_blank')
  }
}

// ── Stat tile ─────────────────────────────────────────────────────────────────

function StatTile({ emoji, label, value, color, loading }) {
  return (
    <div style={{ background: 'white', borderRadius: 16, padding: '1rem 1.4rem', boxShadow: '0 2px 12px rgba(61,42,53,0.07)', flex: '1 1 140px', minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.4rem' }}>
        <span style={{ fontSize: '1.3rem', lineHeight: 1 }}>{emoji}</span>
        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.72rem', color: 'var(--color-ink-mute)', textTransform: 'uppercase', letterSpacing: '0.07em', fontWeight: 600 }}>
          {label}
        </span>
      </div>
      <div style={{ fontFamily: 'var(--font-sans)', fontSize: '2rem', fontWeight: 800, color: loading ? '#e0e0e0' : color, lineHeight: 1 }}>
        {loading ? '—' : value}
      </div>
    </div>
  )
}

// ── Confirm delete ────────────────────────────────────────────────────────────

function ConfirmDialog({ name, onConfirm, onCancel, loading }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 2000, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        style={{ background: 'white', borderRadius: 20, padding: '2rem', maxWidth: 420, width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1rem' }}>
          <AlertCircle size={22} color="#c62828" />
          <h3 style={{ fontFamily: 'var(--font-heading)', fontStyle: 'italic', fontSize: '1.3rem', color: 'var(--color-ink)', margin: 0 }}>
            Delete submission?
          </h3>
        </div>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.88rem', color: 'var(--color-ink-soft)', lineHeight: 1.65, marginBottom: '1.5rem' }}>
          This permanently removes <strong>{name}</strong>'s submission — all memories, photos and gift data. Photos are deleted from storage. This cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button onClick={onCancel} disabled={loading}
            style={{ background: 'none', border: '1.5px solid #e0e0e0', borderRadius: 10, padding: '8px 18px', fontFamily: 'var(--font-sans)', fontSize: '0.85rem', cursor: 'pointer', color: 'var(--color-ink-soft)' }}>
            Cancel
          </button>
          <button onClick={onConfirm} disabled={loading}
            style={{ background: loading ? '#e0e0e0' : 'linear-gradient(135deg,#c62828,#b71c1c)', border: 'none', borderRadius: 10, padding: '8px 20px', fontFamily: 'var(--font-sans)', fontSize: '0.85rem', fontWeight: 700, color: 'white', cursor: loading ? 'not-allowed' : 'pointer' }}>
            {loading ? 'Deleting…' : 'Delete permanently'}
          </button>
        </div>
      </motion.div>
    </div>
  )
}

// ── Detail panel ─────────────────────────────────────────────────────────────

const TABS = [
  { id: 'profile',   label: 'Profile',   icon: User },
  { id: 'memories',  label: 'Memories',  icon: MessageSquare },
  { id: 'photos',    label: 'Photos',    icon: Image },
  { id: 'gift',      label: 'Gift',      icon: Gift },
]

function InfoField({ label, value, icon: Icon, full }) {
  if (!value) return null
  return (
    <div style={full ? { gridColumn: '1 / -1' } : {}}>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.7rem', fontWeight: 700, color: 'var(--color-ink-mute)', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 3px', display: 'flex', alignItems: 'center', gap: 4 }}>
        {Icon && <Icon size={11} />} {label}
      </p>
      <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--color-ink)', margin: 0, lineHeight: 1.55, wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>
        {value}
      </p>
    </div>
  )
}

function ProfileTab({ submission: s }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(170px,1fr))', gap: '1.1rem 1.5rem' }}>
      <InfoField label="Full Name"   value={s.full_name}   icon={User} />
      <InfoField label="Nickname"    value={s.nickname} />
      <InfoField label="Email"       value={s.email}       icon={Mail} />
      <InfoField label="Phone"       value={s.phone}       icon={Phone} />
      <InfoField label="Birthday"    value={s.birthday}    icon={Calendar} />
      <InfoField label="Department"  value={s.department}  icon={Building} />
      <InfoField label="Address"     value={s.address}     icon={MapPin} full />
      <InfoField label="Submitted"   value={fmtDateTime(s.submitted_at)} icon={Clock} />
    </div>
  )
}

function MemoriesTab({ memories }) {
  if (memories.length === 0) {
    return <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.85rem', color: 'var(--color-ink-mute)', margin: 0 }}>No memory answers submitted.</p>
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      {memories.map(m => (
        <div key={m.question_key} style={{ background: '#fdf8ff', borderRadius: 10, padding: '0.85rem 1rem', borderLeft: '3px solid #c2185b22' }}>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.73rem', fontWeight: 700, color: '#c2185b', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 5px' }}>
            {MEMORY_LABELS[m.question_key] ?? m.question_key}
          </p>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--color-ink)', margin: 0, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
            {m.answer}
          </p>
        </div>
      ))}
    </div>
  )
}

function PhotosTab({ photos, submissionName }) {
  const [lightbox, setLightbox] = useState(null)
  const [downloading, setDownloading] = useState({})

  const handleDownload = async (photo, i) => {
    setDownloading(d => ({ ...d, [photo.id]: true }))
    const ext = photo.mime_type === 'image/png' ? 'png' : photo.mime_type === 'image/webp' ? 'webp' : 'jpg'
    await downloadPhotoBlob(photo.signedUrl, `${submissionName}_photo_${i + 1}.${ext}`)
    setDownloading(d => ({ ...d, [photo.id]: false }))
  }

  if (photos.length === 0) {
    return <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.85rem', color: 'var(--color-ink-mute)', margin: 0 }}>No photos were uploaded.</p>
  }

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(140px,1fr))', gap: '0.75rem' }}>
        {photos.map((p, i) => (
          <div key={p.id} style={{ borderRadius: 12, overflow: 'hidden', background: '#f5f5f5', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            {/* Thumbnail */}
            <div style={{ position: 'relative', aspectRatio: '1', cursor: 'pointer' }} onClick={() => setLightbox(p)}>
              {p.signedUrl ? (
                <img src={p.signedUrl} alt={p.caption || `Photo ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Image size={24} color="#bdbdbd" />
                </div>
              )}
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0)', transition: 'background 0.15s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,0,0,0.3)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,0,0,0)'}>
                <Eye size={18} color="white" style={{ opacity: 0, transition: 'opacity 0.15s' }} className="hover-show" />
              </div>
            </div>
            {/* Caption + download */}
            <div style={{ padding: '0.5rem 0.6rem' }}>
              {p.caption && (
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.72rem', color: 'var(--color-ink-soft)', margin: '0 0 4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {p.caption}
                </p>
              )}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', color: 'var(--color-ink-mute)' }}>
                  {p.file_size ? `${(p.file_size / 1024).toFixed(0)} KB` : ''}
                </span>
                {p.signedUrl && (
                  <button onClick={() => handleDownload(p, i)} disabled={downloading[p.id]}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 3, color: downloading[p.id] ? '#bdbdbd' : '#c2185b', display: 'flex', alignItems: 'center' }}
                    title="Download photo">
                    <Download size={13} />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
            style={{ position: 'fixed', inset: 0, zIndex: 3000, background: 'rgba(0,0,0,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', cursor: 'zoom-out' }}
          >
            <img src={lightbox.signedUrl} alt={lightbox.caption || 'Photo'} style={{ maxWidth: '100%', maxHeight: '85vh', borderRadius: 10, objectFit: 'contain', boxShadow: '0 8px 40px rgba(0,0,0,0.6)' }} onClick={e => e.stopPropagation()} />
            {lightbox.caption && (
              <div style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.75)', borderRadius: 20, padding: '6px 16px', backdropFilter: 'blur(8px)' }}>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.88rem', color: 'white', margin: 0 }}>{lightbox.caption}</p>
              </div>
            )}
            <button onClick={() => setLightbox(null)}
              style={{ position: 'fixed', top: 16, right: 16, background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white', backdropFilter: 'blur(4px)' }}>
              <X size={18} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function GiftTab({ gift }) {
  if (!gift) return <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.85rem', color: 'var(--color-ink-mute)', margin: 0 }}>No gift was included with this submission.</p>

  const GIFT_LABELS = { card: 'Digital Greeting Card', box: 'Surprise Gift Box', coupons: 'Friendship Coupons', scrapbook: 'Mini Scrapbook' }
  const GIFT_EMOJI  = { card: '💌', box: '🎁', coupons: '🎀', scrapbook: '📖' }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1.1rem' }}>
        <span style={{ fontSize: '1.4rem' }}>{GIFT_EMOJI[gift.gift_type] || '🎁'}</span>
        <div>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.73rem', fontWeight: 700, color: 'var(--color-ink-mute)', textTransform: 'uppercase', letterSpacing: '0.07em', margin: 0 }}>Gift type</p>
          <p style={{ fontFamily: 'var(--font-heading)', fontStyle: 'italic', fontSize: '1rem', color: '#7b1fa2', margin: 0 }}>
            {GIFT_LABELS[gift.gift_type] || gift.gift_type}
          </p>
        </div>
      </div>
      <GiftPreview giftType={gift.gift_type} giftData={gift.gift_data} />
    </div>
  )
}

function DetailPanel({ submissionId, submissionName, onClose, onDeleted }) {
  const [detail, setDetail]       = useState(null)
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState('')
  const [tab, setTab]             = useState('profile')
  const [confirmDel, setConfirmDel] = useState(false)
  const [deleting, setDeleting]   = useState(false)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    setLoading(true); setError(''); setTab('profile')
    getSubmissionDetail(submissionId).then(res => {
      if (!res.success) { setError(res.error); setLoading(false); return }
      setDetail(res)
      setLoading(false)
    })
  }, [submissionId])

  const handleDelete = async () => {
    setDeleting(true)
    const res = await deleteSubmission(submissionId)
    if (!res.success) { setDeleting(false); setConfirmDel(false); setError(res.error); return }
    onDeleted(submissionId)
  }

  const handleExportSingle = async () => {
    setExporting(true)
    const res = await exportSingleSubmission(submissionId)
    if (res.success) triggerDownload(res.text, res.filename)
    setExporting(false)
  }

  const tabCounts = detail ? {
    photos:   detail.photos.length,
    memories: detail.memories.length,
    gift:     detail.gift ? 1 : 0,
  } : {}

  return (
    <>
      <motion.div
        initial={{ opacity: 0, x: 48 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 48 }}
        transition={{ type: 'spring', stiffness: 200, damping: 28 }}
        style={{ position: 'fixed', right: 0, top: 0, bottom: 0, zIndex: 600, width: 'min(600px, 100vw)', background: 'white', boxShadow: '-8px 0 36px rgba(0,0,0,0.13)', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}
      >
        {/* Panel header */}
        <div style={{ position: 'sticky', top: 0, zIndex: 2, background: 'white', borderBottom: '1px solid #f5e6ea', padding: '1rem 1.4rem' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.9rem' }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-heading)', fontStyle: 'italic', fontSize: '1.3rem', color: 'var(--color-ink)', margin: '0 0 2px' }}>
                {submissionName}
              </h2>
              {detail && (
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.76rem', color: 'var(--color-ink-mute)', margin: 0 }}>
                  Submitted {fmtDateTime(detail.submission.submitted_at)}
                </p>
              )}
            </div>
            <div style={{ display: 'flex', gap: '0.4rem', flexShrink: 0 }}>
              {detail && (
                <button onClick={handleExportSingle} disabled={exporting}
                  title="Export this submission as text"
                  style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: '1.5px solid #e0e0e0', borderRadius: 8, padding: '5px 10px', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '0.76rem', color: 'var(--color-ink-soft)' }}>
                  <FileText size={12} /> {exporting ? '…' : 'Export'}
                </button>
              )}
              {detail && (
                <button onClick={() => setConfirmDel(true)}
                  style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#fff0f0', border: '1.5px solid #ffcdd2', borderRadius: 8, padding: '5px 10px', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '0.76rem', color: '#c62828' }}>
                  <Trash2 size={12} /> Delete
                </button>
              )}
              <button onClick={onClose}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: 'var(--color-ink-mute)', display: 'flex', alignItems: 'center' }}>
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: '0.25rem' }}>
            {TABS.map(t => {
              const count = tabCounts[t.id]
              return (
                <button key={t.id} onClick={() => setTab(t.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 12px', borderRadius: 8, border: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '0.78rem', fontWeight: tab === t.id ? 700 : 400, background: tab === t.id ? '#fce4ec' : 'transparent', color: tab === t.id ? '#c2185b' : 'var(--color-ink-soft)', transition: 'background 0.15s' }}>
                  <t.icon size={13} />
                  {t.label}
                  {count !== undefined && count > 0 && (
                    <span style={{ background: tab === t.id ? '#c2185b' : '#e0e0e0', color: tab === t.id ? 'white' : 'var(--color-ink-mute)', borderRadius: 20, padding: '1px 6px', fontSize: '0.65rem', fontWeight: 700 }}>
                      {count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '1.4rem 1.4rem 2rem', flex: 1 }}>
          {loading && <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem', color: 'var(--color-ink-mute)', margin: 0 }}>Loading…</p>}
          {error && (
            <div style={{ background: '#fff0f0', border: '1px solid #ffcdd2', borderRadius: 10, padding: '0.75rem 1rem', color: '#c62828', fontFamily: 'var(--font-sans)', fontSize: '0.85rem', display: 'flex', gap: 8 }}>
              <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 2 }} /> {error}
            </div>
          )}
          {detail && (
            <AnimatePresence mode="wait">
              <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.15 }}>
                {tab === 'profile'  && <ProfileTab  submission={detail.submission} />}
                {tab === 'memories' && <MemoriesTab memories={detail.memories} />}
                {tab === 'photos'   && <PhotosTab   photos={detail.photos} submissionName={detail.submission.full_name.replace(/\s+/g, '_')} />}
                {tab === 'gift'     && <GiftTab     gift={detail.gift} />}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </motion.div>

      {confirmDel && (
        <ConfirmDialog
          name={detail?.submission?.full_name ?? submissionName}
          onConfirm={handleDelete}
          onCancel={() => setConfirmDel(false)}
          loading={deleting}
        />
      )}
    </>
  )
}

// ── Submissions list row ──────────────────────────────────────────────────────

function SubRow({ sub, selected, onClick }) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ background: selected ? '#fdf0f4' : '#fdf6f9' }}
      style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.9rem', padding: '0.85rem 1.25rem', background: selected ? '#fdf0f4' : 'white', border: 'none', cursor: 'pointer', textAlign: 'left', transition: 'background 0.12s' }}
    >
      <div style={{ width: 38, height: 38, borderRadius: '50%', flexShrink: 0, background: 'linear-gradient(135deg,#fce4ec,#f3e5ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-heading)', fontStyle: 'italic', fontSize: '1rem', color: '#c2185b' }}>
        {sub.full_name.charAt(0).toUpperCase()}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-ink)', margin: '0 0 2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {sub.full_name}
          {sub.nickname && <span style={{ fontWeight: 400, color: 'var(--color-ink-mute)', marginLeft: 6, fontSize: '0.82rem' }}>· {sub.nickname}</span>}
        </p>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {sub.department && <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.74rem', color: 'var(--color-ink-soft)' }}>{sub.department}</span>}
          {sub.email && <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.74rem', color: 'var(--color-ink-mute)', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 160, whiteSpace: 'nowrap' }}>{sub.email}</span>}
        </div>
      </div>
      <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexShrink: 0 }}>
        {sub.photoCount > 0 && (
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', background: '#e3f2fd', color: '#1565c0', borderRadius: 20, padding: '2px 7px', fontWeight: 600 }}>
            {sub.photoCount} 📸
          </span>
        )}
        {sub.giftCount > 0 && (
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.68rem', background: '#fce4ec', color: '#c2185b', borderRadius: 20, padding: '2px 7px', fontWeight: 600 }}>
            🎁
          </span>
        )}
        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.72rem', color: 'var(--color-ink-mute)', whiteSpace: 'nowrap' }}>
          {fmtDate(sub.submitted_at)}
        </span>
        <ChevronRight size={15} color={selected ? '#c2185b' : '#bdbdbd'} style={{ transform: selected ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }} />
      </div>
    </motion.button>
  )
}

// ── Main dashboard ────────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const navigate = useNavigate()

  const [stats, setStats]           = useState({ totalSubmissions: 0, totalPhotos: 0, totalGifts: 0 })
  const [statsLoading, setStatsLoading] = useState(true)
  const [submissions, setSubmissions] = useState([])
  const [listLoading, setListLoading] = useState(true)
  const [listError, setListError]   = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [exporting, setExporting]   = useState(false)

  // List controls
  const [search, setSearch]   = useState('')
  const [sortKey, setSortKey] = useState('newest')
  const [filterDept, setFilterDept] = useState('')

  const load = useCallback(async () => {
    setListLoading(true); setListError('')
    setStatsLoading(true)

    const [subRes, statsRes] = await Promise.all([getSubmissions(), getDashboardStats()])

    if (!subRes.success) { setListError(subRes.error); setListLoading(false) }
    else { setSubmissions(subRes.submissions); setListLoading(false) }

    if (statsRes.success) setStats(statsRes)
    setStatsLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const departments = useMemo(() => {
    const depts = [...new Set(submissions.map(s => s.department).filter(Boolean))].sort()
    return depts
  }, [submissions])

  const filtered = useMemo(() => {
    let list = [...submissions]
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      list = list.filter(s =>
        s.full_name?.toLowerCase().includes(q) ||
        s.nickname?.toLowerCase().includes(q) ||
        s.email?.toLowerCase().includes(q) ||
        s.department?.toLowerCase().includes(q)
      )
    }
    if (filterDept) list = list.filter(s => s.department === filterDept)
    if (sortKey === 'oldest')   list.sort((a, b) => new Date(a.submitted_at) - new Date(b.submitted_at))
    if (sortKey === 'name_asc') list.sort((a, b) => a.full_name.localeCompare(b.full_name))
    if (sortKey === 'name_desc') list.sort((a, b) => b.full_name.localeCompare(a.full_name))
    // 'newest' is the default from the DB query
    return list
  }, [submissions, search, filterDept, sortKey])

  const handleSignOut = async () => { await adminSignOut(); navigate('/admin/login') }

  const handleExportAll = async () => {
    setExporting(true)
    const res = await exportSubmissionsCSV()
    if (res.success) triggerDownload(res.csv, `pavi-submissions-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8')
    setExporting(false)
  }

  const handleDeleted = (id) => {
    setSubmissions(prev => prev.filter(s => s.id !== id))
    setStats(s => ({ ...s, totalSubmissions: Math.max(0, s.totalSubmissions - 1) }))
    setSelectedId(null)
    // Reload stats for accurate photo/gift counts
    getDashboardStats().then(res => { if (res.success) setStats(res) })
  }

  const selectedSub = submissions.find(s => s.id === selectedId)

  return (
    <div style={{ minHeight: '100vh', background: '#fdf6f9', display: 'flex', flexDirection: 'column' }}>

      {/* Top bar */}
      <div style={{ background: 'white', borderBottom: '1px solid #f5e6ea', height: 60, padding: '0 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 1px 8px rgba(61,42,53,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '1.35rem' }}>📖</span>
          <span style={{ fontFamily: 'var(--font-heading)', fontStyle: 'italic', fontSize: '1.1rem', color: 'var(--color-ink)' }}>Pavi's Little Book of Us</span>
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.7rem', background: '#fce4ec', color: '#c2185b', padding: '2px 8px', borderRadius: 20, fontWeight: 700 }}>Admin</span>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button onClick={handleExportAll} disabled={exporting || submissions.length === 0}
            style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: '1.5px solid #e0e0e0', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-soft)', opacity: submissions.length === 0 ? 0.5 : 1 }}>
            <Download size={13} /> {exporting ? 'Exporting…' : 'Export all CSV'}
          </button>
          <button onClick={handleSignOut}
            style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: '1.5px solid #e0e0e0', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-soft)' }}>
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 920, margin: '0 auto', padding: '1.75rem 1.5rem', width: '100%' }}>

        {/* Stats */}
        <div style={{ display: 'flex', gap: '0.9rem', marginBottom: '1.75rem', flexWrap: 'wrap' }}>
          <StatTile emoji="👩‍🎓" label="Friends"      value={stats.totalSubmissions} color="#c2185b" loading={statsLoading} />
          <StatTile emoji="📸" label="Photos"         value={stats.totalPhotos}      color="#1565c0" loading={statsLoading} />
          <StatTile emoji="🎁" label="Gifts created"  value={stats.totalGifts}       color="#7b1fa2" loading={statsLoading} />
        </div>

        {/* Search + sort + filter */}
        <div style={{ display: 'flex', gap: '0.65rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 220px', position: 'relative' }}>
            <Search size={14} color="#bdbdbd" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            <input
              type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, email, department…"
              style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px 8px 32px', border: '1.5px solid #e0e0e0', borderRadius: 10, fontFamily: 'var(--font-sans)', fontSize: '0.85rem', outline: 'none', background: 'white' }}
              onFocus={e => e.target.style.borderColor = '#c2185b'}
              onBlur={e => e.target.style.borderColor = '#e0e0e0'}
            />
            {search && (
              <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 2, color: '#bdbdbd', display: 'flex', alignItems: 'center' }}>
                <X size={13} />
              </button>
            )}
          </div>

          <select value={sortKey} onChange={e => setSortKey(e.target.value)}
            style={{ padding: '8px 12px', border: '1.5px solid #e0e0e0', borderRadius: 10, fontFamily: 'var(--font-sans)', fontSize: '0.82rem', background: 'white', cursor: 'pointer', outline: 'none', color: 'var(--color-ink)' }}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name_asc">Name A → Z</option>
            <option value="name_desc">Name Z → A</option>
          </select>

          {departments.length > 0 && (
            <select value={filterDept} onChange={e => setFilterDept(e.target.value)}
              style={{ padding: '8px 12px', border: '1.5px solid #e0e0e0', borderRadius: 10, fontFamily: 'var(--font-sans)', fontSize: '0.82rem', background: 'white', cursor: 'pointer', outline: 'none', color: filterDept ? 'var(--color-ink)' : '#bdbdbd' }}>
              <option value="">All departments</option>
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          )}
        </div>

        {/* Result count */}
        {!listLoading && submissions.length > 0 && (
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-mute)', margin: '0 0 0.65rem' }}>
            {filtered.length === submissions.length
              ? `${submissions.length} submission${submissions.length !== 1 ? 's' : ''}`
              : `${filtered.length} of ${submissions.length} shown`}
          </p>
        )}

        {/* Error */}
        {listError && (
          <div style={{ background: '#fff0f0', border: '1px solid #ffcdd2', borderRadius: 10, padding: '0.75rem 1rem', color: '#c62828', fontFamily: 'var(--font-sans)', fontSize: '0.85rem', marginBottom: '1rem', display: 'flex', gap: 8 }}>
            <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 2 }} /> {listError}
          </div>
        )}

        {/* Submissions list */}
        {listLoading ? (
          <div style={{ textAlign: 'center', paddingTop: '3rem', color: 'var(--color-ink-mute)', fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}>
            Loading submissions…
          </div>
        ) : submissions.length === 0 ? (
          <div style={{ textAlign: 'center', paddingTop: '4rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
            <p style={{ fontFamily: 'var(--font-heading)', fontStyle: 'italic', fontSize: '1.4rem', color: 'var(--color-ink-soft)', margin: '0 0 0.5rem' }}>No submissions yet</p>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.85rem', color: 'var(--color-ink-mute)', margin: 0 }}>Submissions will appear here when friends fill in the form.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', paddingTop: '3rem', color: 'var(--color-ink-mute)', fontFamily: 'var(--font-sans)', fontSize: '0.88rem' }}>
            No submissions match your search.
          </div>
        ) : (
          <div style={{ background: 'white', borderRadius: 16, boxShadow: '0 2px 12px rgba(61,42,53,0.07)', overflow: 'hidden' }}>
            {filtered.map((sub, i) => (
              <div key={sub.id} style={{ borderBottom: i < filtered.length - 1 ? '1px solid #f5e6ea' : 'none' }}>
                <SubRow sub={sub} selected={sub.id === selectedId} onClick={() => setSelectedId(sub.id === selectedId ? null : sub.id)} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Detail panel */}
      <AnimatePresence>
        {selectedId && selectedSub && (
          <DetailPanel
            key={selectedId}
            submissionId={selectedId}
            submissionName={selectedSub.full_name}
            onClose={() => setSelectedId(null)}
            onDeleted={handleDeleted}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

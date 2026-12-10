/**
 * GiftPreview — read-only renderers for all 4 gift types.
 * Gift data comes from the database (JSON blob stored at submission time).
 * Photos inside cards/scrapbooks were blob URLs — they won't load; shown as placeholders.
 */

import { useState } from 'react'
import { ChevronLeft, ChevronRight, Image } from 'lucide-react'

// ── Card ─────────────────────────────────────────────────────────────────────

function CardPreview({ giftData }) {
  const d = giftData?.card
  if (!d) return <EmptyGift label="greeting card" />

  return (
    <div style={{
      background: d.bg || 'linear-gradient(135deg,#fce4ec,#fff0f5)',
      borderRadius: 20, padding: '2.25rem 2rem', minHeight: 320,
      position: 'relative', overflow: 'hidden',
      boxShadow: '0 4px 28px rgba(0,0,0,0.1)',
    }}>
      {/* Photo — blob URLs from submitter session won't load; show placeholder if set */}
      {d.photo && (
        <div style={{ width: 80, height: 80, borderRadius: '50%', margin: '0 auto 1.25rem', overflow: 'hidden', border: '3px solid white', boxShadow: '0 2px 10px rgba(0,0,0,0.15)' }}>
          <img src={d.photo} alt="card photo" style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={e => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement.style.background = '#f5e6ea'; e.currentTarget.parentElement.style.display = 'flex'; e.currentTarget.parentElement.style.alignItems = 'center'; e.currentTarget.parentElement.style.justifyContent = 'center'; e.currentTarget.insertAdjacentHTML('afterend','<span style="font-size:1.5rem">🖼</span>') }} />
        </div>
      )}

      {d.heading && (
        <p style={{ fontFamily: d.font || 'Georgia,serif', fontStyle: 'italic', fontSize: '1.6rem', color: d.headingColor || '#c2185b', textAlign: 'center', margin: '0 0 0.5rem', lineHeight: 1.3 }}>
          {d.heading}
        </p>
      )}

      <div style={{ height: 1, background: `${d.headingColor || '#c2185b'}33`, margin: '0.6rem 2rem 0.9rem' }} />

      {d.message && (
        <p style={{ fontFamily: d.font || 'Georgia,serif', fontSize: '0.95rem', color: d.messageColor || '#333', textAlign: 'center', margin: 0, lineHeight: 1.75, whiteSpace: 'pre-wrap' }}>
          {d.message}
        </p>
      )}

      {/* Stickers */}
      {(d.stickers || []).map(s => (
        <span key={s.id} style={{ position: 'absolute', left: `${s.x}%`, top: `${s.y}%`, fontSize: s.size || 24, lineHeight: 1, pointerEvents: 'none', userSelect: 'none' }}>
          {s.emoji}
        </span>
      ))}
    </div>
  )
}

// ── Surprise Box ─────────────────────────────────────────────────────────────

function BoxPreview({ giftData }) {
  const d = giftData?.box
  if (!d?.message) return <EmptyGift label="surprise gift box" />

  return (
    <div style={{ background: 'linear-gradient(135deg,#f3e5ff,#fce4ec)', borderRadius: 20, padding: '2.5rem 2rem', textAlign: 'center', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}>
      <div style={{ fontSize: '3rem', marginBottom: '1rem', lineHeight: 1 }}>🎁</div>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', fontWeight: 600, color: '#7b1fa2', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 0.9rem' }}>
        Surprise Message
      </p>
      <div style={{ background: 'white', borderRadius: 14, padding: '1.25rem 1.5rem', maxWidth: 420, margin: '0 auto', boxShadow: '0 2px 10px rgba(0,0,0,0.06)' }}>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--color-ink)', margin: 0, lineHeight: 1.75, whiteSpace: 'pre-wrap', textAlign: 'left' }}>
          {d.message}
        </p>
      </div>
    </div>
  )
}

// ── Friendship Coupons ────────────────────────────────────────────────────────

function CouponCard({ coupon }) {
  return (
    <div style={{ background: coupon.bg || 'linear-gradient(135deg,#fce4ec,#fff)', borderRadius: 14, padding: '0.9rem 1.1rem', border: `2px dashed ${coupon.color || '#c2185b'}44`, position: 'relative', display: 'flex', gap: '0.75rem', alignItems: 'flex-start', margin: '0 6px' }}>
      <div style={{ position: 'absolute', left: -7, top: '50%', transform: 'translateY(-50%)', width: 14, height: 14, borderRadius: '50%', background: 'white', border: '1px solid #e0e0e0' }} />
      <div style={{ position: 'absolute', right: -7, top: '50%', transform: 'translateY(-50%)', width: 14, height: 14, borderRadius: '50%', background: 'white', border: '1px solid #e0e0e0' }} />
      <span style={{ fontSize: '1.6rem', flexShrink: 0, lineHeight: 1.2, marginTop: 2 }}>{coupon.emoji}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '0.88rem', color: coupon.color || '#c2185b', margin: '0 0 3px' }}>{coupon.title}</p>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-soft)', margin: 0, lineHeight: 1.5 }}>{coupon.desc}</p>
      </div>
    </div>
  )
}

function CouponsPreview({ giftData }) {
  const coupons = giftData?.coupons?.coupons || []
  if (coupons.length === 0) return <EmptyGift label="coupon book" />

  return (
    <div>
      <p style={{ fontFamily: 'var(--font-heading)', fontStyle: 'italic', fontSize: '1.1rem', color: 'var(--color-ink)', textAlign: 'center', margin: '0 0 1rem' }}>
        🎀 Friendship Coupons ({coupons.length})
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        {coupons.map(c => <CouponCard key={c.id} coupon={c} />)}
      </div>
    </div>
  )
}

// ── Mini Scrapbook ────────────────────────────────────────────────────────────

const PAGE_BGS = {
  cream: '#fdf6f0', blush: '#fff0f5', lavender: '#f5f0ff',
  mint: '#f0fff4', sky: '#f0f8ff', white: '#ffffff',
  pink: '#fce4ec', purple: '#ede7f6', yellow: '#fffde7',
}

function ScrapbookPage({ page }) {
  const bg = PAGE_BGS[page.bg] || page.bg || '#fdf6f0'
  const elements = page.elements || []

  return (
    <div style={{ background: bg, borderRadius: 14, minHeight: 280, position: 'relative', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.06)', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
      {elements.length === 0 && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ccc', fontFamily: 'var(--font-sans)', fontSize: '0.8rem' }}>
          Empty page
        </div>
      )}
      {elements.map(el => {
        if (el.type === 'text') return (
          <div key={el.id} style={{ position: 'absolute', left: `${el.x}%`, top: `${el.y}%`, fontFamily: el.fontFamily || 'Georgia,serif', fontSize: el.fontSize || 16, color: el.color || '#333', whiteSpace: 'pre-wrap', maxWidth: '65%', lineHeight: 1.5, userSelect: 'none', pointerEvents: 'none' }}>
            {el.content}
          </div>
        )
        if (el.type === 'sticker') return (
          <span key={el.id} style={{ position: 'absolute', left: `${el.x}%`, top: `${el.y}%`, fontSize: el.size || 32, lineHeight: 1, userSelect: 'none', pointerEvents: 'none' }}>
            {el.content}
          </span>
        )
        if (el.type === 'photo') return (
          <div key={el.id} style={{ position: 'absolute', left: `${el.x}%`, top: `${el.y}%`, width: `${el.size || 30}%`, transform: `rotate(${el.rotation || 0}deg)`, background: '#f0f0f0', borderRadius: 6, aspectRatio: '4/3', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '3px solid white', boxShadow: '0 2px 8px rgba(0,0,0,0.15)', fontSize: '1.4rem', color: '#ccc' }}>
            🖼
          </div>
        )
        return null
      })}
    </div>
  )
}

function ScrapbookPreview({ giftData }) {
  const pages = giftData?.scrapbook?.pages || []
  const [idx, setIdx] = useState(0)
  if (pages.length === 0) return <EmptyGift label="scrapbook" />

  const page = pages[Math.min(idx, pages.length - 1)]

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <span style={{ fontFamily: 'var(--font-heading)', fontStyle: 'italic', fontSize: '1rem', color: 'var(--color-ink)' }}>
          📖 Mini Scrapbook
        </span>
        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.78rem', color: 'var(--color-ink-mute)' }}>
          {pages.length} page{pages.length !== 1 ? 's' : ''}
        </span>
      </div>

      <ScrapbookPage page={page} />

      {pages.length > 1 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', marginTop: '0.9rem' }}>
          <button onClick={() => setIdx(i => Math.max(0, i - 1))} disabled={idx === 0}
            style={{ background: 'none', border: '1.5px solid #e0e0e0', borderRadius: '50%', width: 32, height: 32, cursor: idx === 0 ? 'default' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: idx === 0 ? 0.4 : 1 }}>
            <ChevronLeft size={16} />
          </button>
          <div style={{ display: 'flex', gap: 5 }}>
            {pages.map((_, i) => (
              <button key={i} onClick={() => setIdx(i)} style={{ width: 8, height: 8, borderRadius: '50%', border: 'none', cursor: 'pointer', background: i === idx ? '#c2185b' : '#e0e0e0', padding: 0 }} />
            ))}
          </div>
          <button onClick={() => setIdx(i => Math.min(pages.length - 1, i + 1))} disabled={idx === pages.length - 1}
            style={{ background: 'none', border: '1.5px solid #e0e0e0', borderRadius: '50%', width: 32, height: 32, cursor: idx === pages.length - 1 ? 'default' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: idx === pages.length - 1 ? 0.4 : 1 }}>
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Thumbnail strip */}
      {pages.length > 1 && (
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', overflowX: 'auto', paddingBottom: 4 }}>
          {pages.map((p, i) => (
            <button key={i} onClick={() => setIdx(i)} style={{ flexShrink: 0, width: 60, height: 45, borderRadius: 8, background: PAGE_BGS[p.bg] || p.bg || '#fdf6f0', border: `2px solid ${i === idx ? '#c2185b' : '#e0e0e0'}`, cursor: 'pointer', overflow: 'hidden', position: 'relative' }}>
              <span style={{ position: 'absolute', bottom: 2, right: 4, fontFamily: 'var(--font-sans)', fontSize: '0.6rem', color: '#999' }}>{i + 1}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Empty state ───────────────────────────────────────────────────────────────

function EmptyGift({ label }) {
  return (
    <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--color-ink-mute)' }}>
      <div style={{ fontSize: '2rem', marginBottom: '0.6rem' }}>🎁</div>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.85rem', margin: 0 }}>
        No {label} data to display.
      </p>
    </div>
  )
}

// ── Main export ───────────────────────────────────────────────────────────────

export default function GiftPreview({ giftType, giftData }) {
  if (!giftType || !giftData) return <EmptyGift label="gift" />
  if (giftType === 'card')      return <CardPreview      giftData={giftData} />
  if (giftType === 'box')       return <BoxPreview       giftData={giftData} />
  if (giftType === 'coupons')   return <CouponsPreview   giftData={giftData} />
  if (giftType === 'scrapbook') return <ScrapbookPreview giftData={giftData} />
  return <EmptyGift label={giftType} />
}

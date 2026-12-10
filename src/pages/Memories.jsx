import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import PageLayout from '../components/layout/PageLayout'
import ProgressStepper from '../components/form/ProgressStepper'
import Step1About from '../components/form/Step1About'
import Step2Memories from '../components/form/Step2Memories'
import Step3Photos from '../components/form/Step3Photos'
import Step4Gift from '../components/form/Step4Gift'
import Step5Review from '../components/form/Step5Review'

const STORAGE_KEY = 'pavi_memory_draft'

const initAbout = {
  fullName: '', nickname: '', phone: '',
  email: '', birthday: '', address: '', department: '',
}
const initMemories = {
  favouriteMemory: '', threeWords: '', funniest: '',
  willMiss: '', wantedToTell: '', advice: '', neverForget: '',
}

export default function Memories() {
  const navigate = useNavigate()
  const topRef = useRef(null)
  const hasSubmitted = useRef(false)

  const [step, setStep]           = useState(1)
  const [about, setAbout]         = useState(initAbout)
  const [memories, setMemories]   = useState(initMemories)
  const [photos, setPhotos]       = useState([])   // File objects — not in localStorage
  const [errors, setErrors]       = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError]   = useState('')

  // Restore draft from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const { about: a, memories: m, step: s } = JSON.parse(saved)
        if (a) setAbout(a)
        if (m) setMemories(m)
        if (s && s >= 1 && s <= 5) setStep(s)
      }
    } catch (_) {}
  }, [])

  // Persist draft to localStorage (photos excluded — they're File objects)
  useEffect(() => {
    if (hasSubmitted.current) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ about, memories, step }))
    } catch (_) {}
  }, [about, memories, step])

  // Scroll to top of form on step change
  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [step])

  /* ── Validation ──────────────────────────────────────────────── */
  const validateStep1 = () => {
    const errs = {}
    if (!about.fullName.trim()) errs.fullName = 'Your name is required so Pavi knows who left this memory.'
    if (about.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(about.email)) {
      errs.email = 'That email doesn\'t look right.'
    }
    return errs
  }

  const validateStep2 = () => {
    const errs = {}
    if (!memories.favouriteMemory.trim()) {
      errs.favouriteMemory = 'This is the most important one — please share at least one memory! 🌸'
    }
    return errs
  }

  /* ── Navigation handlers ─────────────────────────────────────── */
  const goToStep = (n) => {
    setErrors({})
    setStep(n)
  }

  const handleStep1Next = (valid) => {
    const errs = validateStep1()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setErrors({})
    goToStep(2)
  }

  const handleStep2Next = () => {
    const errs = validateStep2()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setErrors({})
    goToStep(3)
  }

  /* ── Submit ──────────────────────────────────────────────────── */
  const handleSubmit = async () => {
    if (isSubmitting || hasSubmitted.current) return
    setIsSubmitting(true)
    setSubmitError('')

    try {
      // Pull finalized gift from sessionStorage if the user visited /gift
      let gift = null
      try {
        const raw = sessionStorage.getItem('pavi_gift_final')
        if (raw) {
          const { type, data } = JSON.parse(raw)
          if (type) gift = { type, data }
        }
      } catch (_) {}

      const { submitMemory } = await import('../lib/submitMemory')
      const result = await submitMemory({ about, memories, photos, gift })
      if (!result.success) throw new Error(result.error)

      hasSubmitted.current = true
      localStorage.removeItem(STORAGE_KEY)
      sessionStorage.removeItem('pavi_gift_draft')
      sessionStorage.removeItem('pavi_gift_final')

      // Revoke photo object URLs
      photos.forEach((p) => URL.revokeObjectURL(p.preview))

      navigate('/thank-you')
    } catch (err) {
      setSubmitError(err.message || 'Something went wrong. Please try again.')
      setIsSubmitting(false)
    }
  }

  /* ── Render ──────────────────────────────────────────────────── */
  return (
    <PageLayout>
      <div ref={topRef} style={{ scrollMarginTop: 128 }} />
      <ProgressStepper currentStep={step} />

      <div
        style={{
          background: 'linear-gradient(180deg, var(--color-blush-50) 0%, var(--color-paper) 100%)',
          minHeight: 'calc(100vh - 128px)',
          paddingBottom: '3rem',
        }}
      >
        {step === 1 && (
          <Step1About
            about={about}
            setAbout={setAbout}
            errors={errors}
            onNext={handleStep1Next}
          />
        )}
        {step === 2 && (
          <Step2Memories
            memories={memories}
            setMemories={setMemories}
            errors={errors}
            onNext={handleStep2Next}
            onBack={() => goToStep(1)}
          />
        )}
        {step === 3 && (
          <Step3Photos
            photos={photos}
            setPhotos={setPhotos}
            onNext={() => goToStep(4)}
            onBack={() => goToStep(2)}
          />
        )}
        {step === 4 && (
          <Step4Gift
            onNext={() => goToStep(5)}
            onBack={() => goToStep(3)}
          />
        )}
        {step === 5 && (
          <Step5Review
            about={about}
            memories={memories}
            photos={photos}
            onBack={() => goToStep(4)}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            submitError={submitError}
          />
        )}
      </div>
    </PageLayout>
  )
}

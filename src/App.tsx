import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import './App.css'

type MoodEntry = {
  id: string
  date: string
  mood: number
  note: string
  gratitude: string
  prompt: string
}

type BreathingPhase = 'inhale' | 'hold' | 'exhale'

const PROMPTS = [
  'What felt most grounding today?',
  'Where did I notice calm or ease?',
  'What do I want to release before sleep?',
  'What is one small kindness I can offer myself?',
]

const STORAGE_KEY = 'mental-wellness-journal'

const initialEntries: MoodEntry[] = [
  {
    id: '1',
    date: '2026-07-12',
    mood: 3,
    note: 'A quiet, steady day with a long walk and gentle pacing.',
    gratitude: 'A warm cup of tea and a clear sky.',
    prompt: 'What felt most grounding today?',
  },
  {
    id: '2',
    date: '2026-07-13',
    mood: 4,
    note: 'Energy felt better after a short stretch and some fresh air.',
    gratitude: 'A thoughtful message from a friend.',
    prompt: 'Where did I notice calm or ease?',
  },
  {
    id: '3',
    date: '2026-07-14',
    mood: 2,
    note: 'A heavier day, but journaling helped me slow down.',
    gratitude: 'A peaceful evening and soft lighting.',
    prompt: 'What do I want to release before sleep?',
  },
]

function App() {
  const [entries, setEntries] = useState<MoodEntry[]>(() => {
    if (typeof window === 'undefined') return initialEntries

    try {
      const stored = window.localStorage.getItem(STORAGE_KEY)
      return stored ? (JSON.parse(stored) as MoodEntry[]) : initialEntries
    } catch {
      return initialEntries
    }
  })
  const [mood, setMood] = useState(3)
  const [note, setNote] = useState('')
  const [gratitude, setGratitude] = useState('')
  const [prompt, setPrompt] = useState(PROMPTS[0])
  const [breathingPhase, setBreathingPhase] = useState<BreathingPhase>('inhale')
  const [isBreathing, setIsBreathing] = useState(false)

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  }, [entries])

  useEffect(() => {
    if (!isBreathing) return

    const durations: Record<BreathingPhase, number> = {
      inhale: 4000,
      hold: 2500,
      exhale: 5000,
    }

    const timeout = window.setTimeout(() => {
      setBreathingPhase((current) => {
        if (current === 'inhale') return 'hold'
        if (current === 'hold') return 'exhale'
        return 'inhale'
      })
    }, durations[breathingPhase])

    return () => window.clearTimeout(timeout)
  }, [breathingPhase, isBreathing])

  const chartData = useMemo(
    () =>
      entries
        .slice()
        .reverse()
        .map((entry) => ({
          label: new Date(entry.date).toLocaleDateString('en', {
            month: 'short',
            day: 'numeric',
          }),
          mood: entry.mood,
        })),
    [entries],
  )

  const averageMood = useMemo(() => {
    if (!entries.length) return 3
    const total = entries.reduce((sum, entry) => sum + entry.mood, 0)
    return Math.round((total / entries.length) * 10) / 10
  }, [entries])

  const latestEntry = entries[0] ?? initialEntries[0]

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!note.trim() && !gratitude.trim()) return

    const newEntry: MoodEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      mood,
      note: note.trim(),
      gratitude: gratitude.trim(),
      prompt,
    }

    setEntries((current) => [newEntry, ...current])
    setNote('')
    setGratitude('')
    setMood(3)
  }

  return (
    <div className="app-shell">
      <motion.header
        className="hero-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div>
          <p className="eyebrow">Quiet reflection</p>
          <h1>Mental Wellness Journal</h1>
          <p className="subtitle">
            Track your mood, capture calm thoughts, and return to a softer rhythm.
          </p>
        </div>
        <div className="hero-metrics">
          <div>
            <span className="metric-label">Average mood</span>
            <strong>{averageMood.toFixed(1)} / 5</strong>
          </div>
          <div>
            <span className="metric-label">Last check-in</span>
            <strong>{new Date(latestEntry.date).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</strong>
          </div>
        </div>
      </motion.header>

      <div className="dashboard-grid">
        <motion.section className="card" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.05 }}>
          <div className="card-heading">
            <div>
              <p className="eyebrow">Today</p>
              <h2>New check-in</h2>
            </div>
            <span className="mood-pill">Mood {mood}/5</span>
          </div>

          <form onSubmit={handleSubmit} className="journal-form">
            <label className="field">
              <span>How are you feeling?</span>
              <input type="range" min="1" max="5" value={mood} onChange={(event) => setMood(Number(event.target.value))} />
            </label>

            <label className="field">
              <span>Journal note</span>
              <textarea rows={4} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Write a few lines about your day..." />
            </label>

            <label className="field">
              <span>Gratitude</span>
              <input type="text" value={gratitude} onChange={(event) => setGratitude(event.target.value)} placeholder="One small thing to be thankful for" />
            </label>

            <div className="prompt-row">
              <div className="prompt-card">
                <span className="prompt-label">Guided prompt</span>
                <p>{prompt}</p>
              </div>
              <button type="button" className="secondary-btn" onClick={() => setPrompt(PROMPTS[Math.floor(Math.random() * PROMPTS.length)])}>
                New prompt
              </button>
            </div>

            <button type="submit" className="primary-btn">Save reflection</button>
          </form>
        </motion.section>

        <motion.section className="card" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
          <div className="card-heading">
            <div>
              <p className="eyebrow">Trends</p>
              <h2>Mood over time</h2>
            </div>
          </div>
          <div className="chart-card">
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: '#8f9bb3', fontSize: 12 }} />
                <YAxis domain={[1, 5]} hide />
                <Tooltip />
                <Line type="monotone" dataKey="mood" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4, fill: '#c4b5fd' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.section>

        <motion.section className="card" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.15 }}>
          <div className="card-heading">
            <div>
              <p className="eyebrow">Gratitude</p>
              <h2>Recent notes</h2>
            </div>
          </div>
          <div className="list-stack">
            <AnimatePresence mode="popLayout">
              {entries.slice(0, 4).map((entry) => (
                <motion.article key={entry.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="entry-card">
                  <div className="entry-top">
                    <strong>{new Date(entry.date).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</strong>
                    <span>{entry.mood}/5</span>
                  </div>
                  <p>{entry.note}</p>
                  <small>Grateful for: {entry.gratitude}</small>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        </motion.section>

        <motion.section className="card" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
          <div className="card-heading">
            <div>
              <p className="eyebrow">Reset</p>
              <h2>Breathing exercise</h2>
            </div>
          </div>
          <div className="breathing-card">
            <motion.div
              className={`breathing-orb ${breathingPhase}`}
              animate={{ scale: breathingPhase === 'inhale' ? 1.16 : breathingPhase === 'hold' ? 1.05 : 0.95 }}
              transition={{ duration: breathingPhase === 'inhale' ? 4 : breathingPhase === 'hold' ? 2.5 : 5, ease: 'easeInOut' }}
            />
            <div className="breathing-copy">
              <p>{breathingPhase === 'inhale' ? 'Inhale gently' : breathingPhase === 'hold' ? 'Hold softly' : 'Exhale slowly'}</p>
              <div className="breathing-actions">
                <button type="button" className="primary-btn" onClick={() => setIsBreathing((value) => !value)}>
                  {isBreathing ? 'Pause' : 'Begin'}
                </button>
                <button type="button" className="secondary-btn" onClick={() => { setIsBreathing(false); setBreathingPhase('inhale') }}>
                  Reset
                </button>
              </div>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  )
}

export default App

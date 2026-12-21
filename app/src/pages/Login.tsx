import React, { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { inputCls } from '../components/ui'

const DEMO_USERS = [
  { label: 'Super Admin (Thikaana)', user: 'superadmin', pass: 'super123', hint: 'Platform / SaaS console' },
  { label: 'Institute Owner', user: 'owner', pass: 'owner123', hint: 'Full coaching-centre access' },
  { label: 'Staff / Teacher', user: 'teacher', pass: 'teacher123', hint: 'Attendance, fees, classes' },
  { label: 'Accountant', user: 'accountant', pass: 'account123', hint: 'Fees & receipts only' },
  { label: 'Student', user: 'student', pass: 'student123', hint: 'Student portal' },
  { label: 'Parent', user: 'parent', pass: 'parent123', hint: 'Parent portal' }
]

const reduceMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/* An answer sheet that fills itself in, one bubble per question. */
const ANSWERS = [1, 3, 0, 2, 2, 1, 3, 0, 1, 2]
function OmrSheet() {
  const [n, setN] = useState(reduceMotion() ? ANSWERS.length : 0)
  useEffect(() => {
    if (reduceMotion()) return
    let i = 0
    const id = setInterval(() => {
      i++
      if (i <= ANSWERS.length) setN(i)
      else if (i > ANSWERS.length + 6) { i = 0; setN(0) }
    }, 420)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="bg-[#fdfbf6] rounded-2xl p-4 sm:p-5 text-slate-900 shadow-[0_30px_60px_-30px_rgba(0,0,0,.6)] relative overflow-hidden">
      <div className="absolute left-0 top-4 bottom-4 w-[6px]" style={{ background: 'repeating-linear-gradient(180deg,#141c33 0 6px,transparent 6px 22px)' }} />
      <div className="flex items-center justify-between mb-3 pl-3">
        <span className="font-mono text-[10px] tracking-[0.14em] text-brand-700 uppercase">JEE Mock · Physics</span>
        <span className="font-mono text-[10px] text-slate-500">Roll <b className="text-slate-900">24071</b></span>
      </div>
      <div className="grid grid-cols-2 gap-x-6 gap-y-2 pl-3">
        {ANSWERS.map((a, q) => (
          <div key={q} className="flex items-center gap-2 text-brand-600">
            <span className="font-mono text-[10px] w-5 text-slate-500">{String(q + 1).padStart(2, '0')}</span>
            {['A', 'B', 'C', 'D'].map((l, o) => (
              <span key={l} className={`bubble ${q < n && o === a ? 'on' : ''}`} style={{ width: 18, height: 18 }} title={l}>
                <span className="absolute inset-0 grid place-items-center text-[8px] font-mono font-semibold" style={{ opacity: q < n && o === a ? 0 : 1 }}>{l}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-4 pt-3 border-t border-dashed border-slate-300 flex items-center justify-between pl-3">
        <span className="text-xs text-slate-500">Auto-graded</span>
        <span className="num font-bold text-lg">{n >= ANSWERS.length ? '36 / 40' : `${n * 4} / 40`}</span>
      </div>
    </div>
  )
}

/* A rank list that keeps reshuffling as scores come in. */
const RACERS = [
  { name: 'Aarav S.', score: 286 },
  { name: 'Ishita R.', score: 281 },
  { name: 'Kabir M.', score: 277 },
  { name: 'Zoya K.', score: 270 },
  { name: 'Rohan P.', score: 266 }
]
function RankRace() {
  const [scores, setScores] = useState(RACERS.map((r) => r.score))
  useEffect(() => {
    if (reduceMotion()) return
    const id = setInterval(() => {
      setScores((s) => s.map((v) => Math.min(300, Math.max(240, v + Math.round((Math.random() - 0.45) * 12)))))
    }, 1800)
    return () => clearInterval(id)
  }, [])
  const order = scores.map((s, i) => ({ s, i })).sort((a, b) => b.s - a.s).map((x) => x.i)
  const ROW = 40
  return (
    <div className="bg-white/[0.06] ring-1 ring-white/10 rounded-2xl p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="font-mono text-[10px] tracking-[0.14em] text-slate-400 uppercase">Live rank · Batch JEE-A</span>
        <span className="flex items-center gap-1.5 font-mono text-[10px] text-brand-300"><span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />updating</span>
      </div>
      <div className="relative" style={{ height: ROW * RACERS.length }}>
        {RACERS.map((r, i) => {
          const rank = order.indexOf(i)
          return (
            <div key={r.name} className="absolute left-0 right-0 flex items-center gap-3 transition-[top] duration-700 ease-[cubic-bezier(.22,1,.3,1)]" style={{ top: rank * ROW, height: ROW - 6 }}>
              <span className={`num w-7 h-7 rounded-full grid place-items-center text-xs font-bold ${rank === 0 ? 'bg-brand-600 text-white' : 'bg-white/10 text-slate-300'}`}>{rank + 1}</span>
              <span className="flex-1 text-sm text-white truncate">{r.name}</span>
              <span className="w-24 h-1.5 rounded-full bg-white/10 overflow-hidden hidden sm:block"><span className="block h-full bg-brand-400 transition-[width] duration-700" style={{ width: `${((scores[i] - 240) / 60) * 100}%` }} /></span>
              <span className="num text-sm font-semibold text-white w-10 text-right">{scores[i]}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [picked, setPicked] = useState('')

  if (user) return <Navigate to="/" replace />

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const res = login(identifier, password)
    if (!res.ok) setError(res.error ?? 'Login failed')
    else navigate('/')
  }

  const fillDemo = (u: string, p: string) => {
    setIdentifier(u)
    setPassword(p)
    setPicked(u)
    setError('')
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.05fr_1fr] bg-slate-900">
      <section className="relative text-white px-6 sm:px-10 py-10 lg:py-12 flex flex-col justify-between gap-8 overflow-hidden">
        <div className="absolute inset-0 opacity-[0.07] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#fff 1.2px, transparent 1.6px)', backgroundSize: '22px 22px' }} />
        <div className="relative flex items-center gap-2.5">
          <span className="w-10 h-10 rounded-xl bg-brand-600 grid place-items-center" aria-hidden="true">
            <span className="grid grid-cols-2 gap-[3px]">{[1, 0, 0, 1].map((f, i) => <span key={i} className={`w-2 h-2 rounded-full ${f ? 'bg-white' : 'ring-1 ring-white/70'}`} />)}</span>
          </span>
          <span className="leading-tight">
            <span className="block font-display font-bold text-lg tracking-tight">Thikaana Coaching ERP</span>
            <span className="block font-mono text-[10px] tracking-[0.14em] text-slate-400 uppercase">For tutors, tuition centres & JEE / NEET institutes</span>
          </span>
        </div>
        <div className="relative">
          <h1 className="font-display font-bold text-4xl sm:text-5xl xl:text-6xl leading-[0.95] tracking-tight">
            Every rank.<br />Every rupee.<br /><span className="text-brand-400">Every roll call.</span>
          </h1>
          <p className="text-slate-300 mt-5 max-w-md text-[15px] leading-relaxed">
            Students, fees, attendance, mock tests, homework, timetables and parent updates — one sheet for the whole institute.
          </p>
        </div>
        <div className="relative grid sm:grid-cols-[1.15fr_1fr] gap-4 items-start">
          <OmrSheet />
          <RankRace />
        </div>
        <p className="relative font-mono text-[10px] tracking-[0.08em] text-slate-500 uppercase">Enabled module + role permission + module dependency = what a user can do</p>
      </section>

      <section className="bg-slate-50 omr-paper flex items-center justify-center px-4 sm:px-8 py-10 order-first lg:order-none">
        <div className="w-full max-w-md animate-rise">
          <div className="flex items-center gap-1.5 mb-3 text-brand-600" aria-hidden="true">
            {['A', 'B', 'C', 'D'].map((l, i) => <span key={l} className={`bubble ${i === 0 ? 'on' : ''}`} style={{ width: 14, height: 14 }} />)}
          </div>
          <h2 className="font-display text-3xl font-bold text-slate-900 tracking-tight">Sign in</h2>
          <p className="text-sm text-slate-500 mt-1 mb-6">Use your username, email or mobile.</p>
          <form onSubmit={submit} className="bg-white rounded-2xl p-5 sm:p-6 shadow-[0_24px_50px_-30px_rgba(20,28,51,.5)] border border-slate-200/80">
            <label className="block mb-3">
              <span className="block text-xs font-semibold text-slate-600 mb-1.5">Username / Email / Mobile</span>
              <input className={inputCls} value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="owner" autoComplete="username" autoFocus />
            </label>
            <label className="block mb-4">
              <span className="block text-xs font-semibold text-slate-600 mb-1.5">Password</span>
              <input
                className={inputCls}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </label>
            {error && <p className="text-sm text-brand-700 bg-brand-50 ring-1 ring-brand-200 rounded-lg px-3 py-2 mb-3">{error}</p>}
            <button type="submit" className="w-full bg-slate-900 hover:bg-brand-600 text-white font-semibold rounded-full py-3 text-sm transition-colors shadow-[0_12px_24px_-14px_rgba(20,28,51,.9)]">
              Log in →
            </button>
          </form>
          <div className="mt-6">
            <p className="font-mono text-[10px] tracking-[0.1em] uppercase text-slate-500 mb-2.5">
              Demo accounts — no live database; all data is local &amp; resettable
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DEMO_USERS.map((d) => (
                <button
                  key={d.user}
                  onClick={() => fillDemo(d.user, d.pass)}
                  className={`text-left rounded-xl px-3 py-2.5 transition-all flex items-start gap-2.5 ${picked === d.user ? 'bg-slate-900 text-white' : 'bg-white ring-1 ring-inset ring-slate-200 hover:ring-slate-900 text-slate-700'}`}
                >
                  <span className={`bubble mt-0.5 ${picked === d.user ? 'on text-brand-400' : 'text-slate-300'}`} />
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold truncate">{d.label}</span>
                    <span className={`block font-mono text-[10px] truncate ${picked === d.user ? 'text-slate-300' : 'text-slate-400'}`}>{d.user} · {d.hint}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

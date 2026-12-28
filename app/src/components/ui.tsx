import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { initials } from '../lib/format'

export { currency, fmtDate, fmtDateTime, daysUntil, pct, initials, todayISO, monthKey } from '../lib/format'

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`bg-white border border-slate-200/80 rounded-2xl shadow-[0_1px_0_rgba(20,28,51,.04),0_18px_36px_-30px_rgba(20,28,51,.45)] ${className}`}>{children}</div>
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-6 flex-wrap">
      <div>
        <div className="flex items-center gap-1.5 mb-2 text-brand-600" aria-hidden="true">
          {['A', 'B', 'C', 'D'].map((l, i) => (
            <span key={l} className={`bubble ${i === 1 ? 'on' : ''}`} style={{ width: 14, height: 14, fontSize: 0 }}>{l}</span>
          ))}
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 mt-1.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-2 flex-wrap">{actions}</div>}
    </div>
  )
}

export function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled,
  className = ''
}: {
  children: React.ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  size?: 'sm' | 'md'
  type?: 'button' | 'submit'
  disabled?: boolean
  className?: string
}) {
  const base =
    'inline-flex items-center gap-1.5 justify-center font-semibold rounded-full transition-[background,transform,box-shadow] duration-200 active:translate-y-px disabled:opacity-50 disabled:cursor-not-allowed'
  const sizes = size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-5 py-2.5 text-sm'
  const variants: Record<string, string> = {
    primary: 'bg-slate-900 text-white hover:bg-brand-600 shadow-[0_10px_20px_-12px_rgba(20,28,51,.8)]',
    secondary: 'bg-white text-slate-800 ring-1 ring-inset ring-slate-300 hover:ring-slate-900',
    danger: 'bg-brand-600 text-white hover:bg-brand-700',
    ghost: 'text-slate-600 hover:bg-slate-100'
  }
  return (
    <button type={type} disabled={disabled} onClick={onClick} className={`${base} ${sizes} ${variants[variant]} ${className}`}>
      {children}
    </button>
  )
}

type Tone = 'slate' | 'green' | 'red' | 'amber' | 'blue' | 'indigo'
const toneCls: Record<Tone, string> = {
  slate: 'bg-slate-100 text-slate-700 ring-slate-300',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  red: 'bg-brand-50 text-brand-700 ring-brand-200',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200',
  blue: 'bg-sky-50 text-sky-700 ring-sky-200',
  indigo: 'bg-slate-900 text-white ring-slate-900'
}

export function Badge({ children, tone = 'slate' }: { children: React.ReactNode; tone?: Tone }) {
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold ring-1 ring-inset ${toneCls[tone]}`}>{children}</span>
}

const statusTone: Record<string, Tone> = {
  ACTIVE: 'green',
  PAID: 'green',
  PRESENT: 'green',
  COMPLETED: 'green',
  RESOLVED: 'green',
  SENT: 'green',
  PENDING: 'amber',
  PARTIAL: 'amber',
  LATE: 'amber',
  TRIAL: 'amber',
  IN_PROGRESS: 'amber',
  HALF_DAY: 'amber',
  QUEUED: 'amber',
  SCHEDULED: 'blue',
  OVERDUE: 'red',
  ABSENT: 'red',
  SUSPENDED: 'red',
  FAILED: 'red',
  DROPPED: 'red',
  INACTIVE: 'slate',
  ARCHIVED: 'slate',
  OPEN: 'blue'
}

export function StatusBadge({ status }: { status: string }) {
  return <Badge tone={statusTone[status] ?? 'slate'}>{status.replace(/_/g, ' ')}</Badge>
}

/** Animates the number inside a formatted string ("₹1,24,500", "86%", "12") from 0. */
export function CountUp({ value }: { value: string }) {
  const m = value.match(/^(\D*?)([\d,]+(?:\.\d+)?)(.*)$/)
  const target = m ? parseFloat(m[2].replace(/,/g, '')) : NaN
  const decimals = m && m[2].includes('.') ? m[2].split('.')[1].length : 0
  const grouped = !!m && m[2].includes(',')
  const [shown, setShown] = useState(isNaN(target) ? value : value)
  const first = useRef(true)
  useEffect(() => {
    if (!m || isNaN(target)) { setShown(value); return }
    const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce || !first.current) { setShown(value); return }
    first.current = false
    let raf = 0
    let t0 = 0
    const fmt = (n: number) => {
      const fixed = n.toFixed(decimals)
      const out = grouped ? Number(fixed).toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : fixed
      return `${m[1]}${out}${m[3]}`
    }
    const step = (t: number) => {
      if (!t0) t0 = t
      const p = Math.min(1, (t - t0) / 900)
      setShown(fmt(target * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(step)
      else setShown(value)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])
  return <>{shown}</>
}

export function StatCard({
  label,
  value,
  tone = 'default',
  hint
}: {
  label: string
  value: string
  tone?: 'default' | 'warn' | 'danger' | 'good'
  hint?: string
}) {
  const tones: Record<string, string> = {
    default: 'text-slate-900',
    warn: 'text-amber-600',
    danger: 'text-brand-600',
    good: 'text-emerald-600'
  }
  const dot: Record<string, number> = { default: 1, good: 0, warn: 2, danger: 3 }
  return (
    <Card className="p-4 sm:p-5 relative overflow-hidden group">
      <div className="flex items-start justify-between gap-2">
        <p className="font-mono text-[10px] font-medium text-slate-500 uppercase tracking-[0.1em]">{label}</p>
        <span className="flex gap-1 text-slate-300 group-hover:text-brand-400 transition-colors" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`bubble ${i === dot[tone] ? 'on text-brand-600' : ''}`} style={{ width: 10, height: 10, borderWidth: 1.2 }} />
          ))}
        </span>
      </div>
      <p className={`num text-2xl sm:text-[1.9rem] font-bold mt-2 leading-none ${tones[tone]}`}><CountUp value={value} /></p>
      {hint && <p className="text-xs text-slate-400 mt-2">{hint}</p>}
    </Card>
  )
}

export function EmptyState({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="text-center py-14 text-slate-400">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      {subtitle && <p className="text-xs mt-1">{subtitle}</p>}
    </div>
  )
}

export function Table({ columns, children }: { columns: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
            {columns.map((c) => (
              <th key={c} className="py-2.5 px-3 whitespace-nowrap">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">{children}</tbody>
      </table>
    </div>
  )
}

export function Modal({
  title,
  onClose,
  children,
  wide
}: {
  title: string
  onClose: () => void
  children: React.ReactNode
  wide?: boolean
}) {
  // Rendered into <body>: the animated page wrapper would otherwise become the
  // reference box for position:fixed and push the form off screen on long pages.
  return createPortal(
    <div
      className="fixed inset-0 bg-slate-900/55 backdrop-blur-[2px] flex items-start sm:items-center justify-center z-50 p-3 sm:p-4 overflow-y-auto"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} my-4 max-h-[92vh] overflow-y-auto animate-rise border-t-4 border-brand-600`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-dashed border-slate-300 sticky top-0 bg-white z-10">
          <h3 className="font-semibold text-slate-900 text-lg">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="w-8 h-8 rounded-full text-slate-400 hover:text-white hover:bg-slate-900 text-xl leading-none grid place-items-center transition-colors">
            &times;
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>,
    document.body
  )
}

export function Field({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block mb-3">
      <span className="block text-xs font-semibold text-slate-600 mb-1.5">
        {label} {required && <span className="text-brand-600">*</span>}
      </span>
      {children}
    </label>
  )
}

export const inputCls =
  'w-full border-[1.5px] border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-4 focus:ring-brand-100 focus:border-slate-900 bg-white transition-shadow'

export function Select({
  value,
  onChange,
  children,
  className = ''
}: {
  value: string
  onChange: (v: string) => void
  children: React.ReactNode
  className?: string
}) {
  return (
    <select className={`${inputCls} ${className}`} value={value} onChange={(e) => onChange(e.target.value)}>
      {children}
    </select>
  )
}

export function ProgressBar({ value, tone = 'brand' }: { value: number; tone?: 'brand' | 'green' | 'amber' | 'red' }) {
  const bar: Record<string, string> = {
    brand: 'bg-slate-900',
    green: 'bg-emerald-500',
    amber: 'bg-amber-500',
    red: 'bg-brand-500'
  }
  const [w, setW] = useState(0)
  useEffect(() => {
    const id = requestAnimationFrame(() => setW(Math.max(0, Math.min(100, value))))
    return () => cancelAnimationFrame(id)
  }, [value])
  return (
    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
      <div className={`h-full rounded-full ${bar[tone]} transition-[width] duration-700 ease-out`} style={{ width: `${w}%` }} />
    </div>
  )
}

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  return (
    <div
      className="rounded-full bg-slate-900 text-white font-semibold flex items-center justify-center shrink-0 ring-2 ring-white shadow-[0_0_0_3.5px_#ffbdd0]"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {initials(name)}
    </div>
  )
}

export function Tabs({ tabs, active, onChange }: { tabs: string[]; active: string; onChange: (t: string) => void }) {
  return (
    <div className="flex gap-1.5 mb-5 overflow-x-auto pb-1" role="tablist">
      {tabs.map((t) => (
        <button
          key={t}
          role="tab"
          aria-selected={active === t}
          onClick={() => onChange(t)}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
            active === t ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-200 hover:ring-slate-400'
          }`}
        >
          <span className={`bubble ${active === t ? 'on text-brand-400' : 'text-slate-300'}`} style={{ width: 12, height: 12 }} />
          {t}
        </button>
      ))}
    </div>
  )
}

export function ModuleDisabledNotice({ moduleName }: { moduleName: string }) {
  return (
    <div className="max-w-lg mx-auto mt-20 text-center">
      <div className="text-4xl mb-3">🔒</div>
      <h2 className="text-lg font-semibold text-slate-800">{moduleName} is switched off</h2>
      <p className="text-sm text-slate-500 mt-1">The Institute Owner can turn this module on from System → Modules.</p>
    </div>
  )
}

export function AccessDeniedNotice() {
  return (
    <div className="max-w-lg mx-auto mt-20 text-center">
      <div className="text-4xl mb-3">🚫</div>
      <h2 className="text-lg font-semibold text-slate-800">Access denied</h2>
      <p className="text-sm text-slate-500 mt-1">Your role does not have permission to view this page.</p>
    </div>
  )
}

export function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  return createPortal(
    <div role="status" className="fixed bottom-4 right-4 z-[60] bg-slate-900 text-white text-sm rounded-2xl pl-3.5 pr-4 py-3 shadow-2xl flex items-center gap-3 animate-rise">
      <span className="bubble on text-brand-400" />
      <span>{message}</span>
      <button onClick={onClose} className="text-slate-400 hover:text-white">
        &times;
      </button>
    </div>,
    document.body
  )
}

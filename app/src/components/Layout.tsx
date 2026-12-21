import React, { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import * as Icons from 'lucide-react'
import { ADMIN_NAV } from '../lib/nav'
import { useAuth } from '../context/AuthContext'
import { useModules } from '../context/ModuleContext'
import { COLLECTIONS, getAll, load } from '../lib/db'
import type { Notification, Organization } from '../lib/types'

function Icon({ name, className }: { name: string; className?: string }) {
  const Cmp = (Icons as any)[name] || Icons.Circle
  return <Cmp className={className} size={17} strokeWidth={2} />
}

export default function Layout() {
  const { user, role, logout, isSuperAdmin, can } = useAuth()
  const isOwner = isSuperAdmin || role?.id === 'role_owner'
  const { isEnabled } = useModules()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const org = load<Organization>(COLLECTIONS.organization, {} as Organization)
  const unread = getAll<Notification>(COLLECTIONS.notifications).filter((n) => !n.read).length

  const visibleSections = ADMIN_NAV.map((section) => ({
    ...section,
    items: section.items.filter((item) => (item.moduleId === null || (isEnabled(item.moduleId) && can(item.moduleId, 'view'))) && (!item.ownerOnly || isOwner))
  })).filter((s) => s.items.length > 0)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const sidebar = (
    <aside className="w-64 shrink-0 bg-slate-900 text-slate-200 flex flex-col h-full relative">
      <div className="h-16 flex items-center gap-2.5 px-4 border-b border-white/10 shrink-0">
        <span className="w-9 h-9 rounded-xl bg-brand-600 grid place-items-center shadow-[0_8px_18px_-8px_rgba(216,31,88,.9)]" aria-hidden="true">
          <span className="grid grid-cols-2 gap-[3px]">
            {[1, 0, 0, 1].map((f, i) => <span key={i} className={`w-[7px] h-[7px] rounded-full ${f ? 'bg-white' : 'ring-1 ring-white/70'}`} />)}
          </span>
        </span>
        <span className="leading-tight">
          <span className="block font-display font-bold text-white text-[15px] tracking-tight">Thikaana Coaching</span>
          <span className="block font-mono text-[9px] tracking-[0.14em] text-slate-400 uppercase">ERP · Rank sheet</span>
        </span>
      </div>
      <nav className="flex-1 overflow-y-auto py-4 px-2.5 space-y-5 scroll-ink">
        {visibleSections.map((section, i) => (
          <div key={i}>
            {section.title && (
              <p className="px-2.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.14em] text-slate-500 mb-1.5 flex items-center gap-2">
                <span className="text-brand-500">Q{i + 1}</span>{section.title}
              </p>
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/' || item.path === '/fees'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `group flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm transition-colors ${
                      isActive ? 'bg-white/[0.07] text-white font-semibold' : 'text-slate-300 hover:bg-white/[0.04] hover:text-white'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className={`bubble ${isActive ? 'on text-brand-400' : 'text-slate-600 group-hover:text-slate-400'}`} style={{ width: 14, height: 14 }} />
                      <Icon name={item.icon} className={isActive ? 'text-brand-300' : 'text-slate-400'} />
                      <span className="truncate">{item.label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="px-4 py-3 border-t border-white/10 font-mono text-[9.5px] tracking-[0.08em] text-slate-500 uppercase">Demo data · no live database</div>
    </aside>
  )

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800">
      <div className="hidden lg:block">{sidebar}</div>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 h-full">{sidebar}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/90 backdrop-blur border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button className="lg:hidden text-slate-500" onClick={() => setOpen(true)}>
              <Icon name="Menu" />
            </button>
            <div className="text-sm text-slate-500 truncate">
              <span className="font-display font-semibold text-slate-900">{org.name}</span> <span className="text-slate-400 hidden sm:inline">/ {org.tagline}</span>
            </div>
          </div>
          <div className="flex items-center gap-3 sm:gap-4">
            <NavLink to="/notifications" className="relative text-slate-500 hover:text-slate-800">
              <Icon name="Bell" />
              {unread > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-brand-600 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center ring-2 ring-white">
                  {unread}
                </span>
              )}
            </NavLink>
            <div className="text-right leading-tight hidden sm:block">
              <p className="text-sm font-medium text-slate-800">{user?.name}</p>
              <p className="text-xs text-slate-400">{role?.name}</p>
            </div>
            <button
              onClick={handleLogout}
              className="text-sm font-semibold text-slate-700 hover:text-white hover:bg-slate-900 ring-1 ring-inset ring-slate-300 hover:ring-slate-900 rounded-full px-3.5 py-1.5 transition-colors"
            >
              Logout
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 sm:p-7 sm:pl-9 omr-paper">
          <div key={location.pathname} className="page-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

import React from 'react';
import {
  LayoutGrid, BarChart3, CalendarDays, ListChecks, ScanLine, Wallet, Building2, Moon, RefreshCw, TrendingUp,
} from 'lucide-react';

// Illustrative numbers only — this is a picture of the partner dashboard, not live data.
const stats = [
  { label: 'Earnings', value: '$1,284', delta: '+18%', highlight: true },
  { label: 'Bookings', value: '46', delta: '+9' },
  { label: 'Check-ins', value: '41', delta: '89%' },
  { label: 'Fill rate', value: '82%', delta: '+6 pts' },
];

const byClass = [
  { name: 'Reformer Flow', pct: 92, amt: '$486' },
  { name: 'Mat Pilates', pct: 70, amt: '$318' },
  { name: 'Barre Burn', pct: 54, amt: '$262' },
  { name: 'Stretch & Release', pct: 38, amt: '$218' },
];

const latest = [
  { who: 'Maya K.', cls: 'Reformer Flow · 18:00', cr: 32 },
  { who: 'Karim H.', cls: 'Mat Pilates · 19:15', cr: 24 },
  { who: 'Nour S.', cls: 'Reformer Flow · 18:00', cr: 32 },
  { who: 'Lea A.', cls: 'Barre Burn · Tue 08:00', cr: 26 },
];

const nav = [
  { icon: LayoutGrid, label: 'Overview', active: true },
  { icon: BarChart3, label: 'Insights' },
  { icon: CalendarDays, label: 'Classes', count: 12 },
  { icon: ListChecks, label: 'Bookings' },
  { icon: ScanLine, label: 'Check-in' },
  { icon: Wallet, label: 'Payouts' },
  { icon: Building2, label: 'Studio profile' },
];

const DashboardPreview: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="relative">
    <div className="absolute -inset-6 bg-[radial-gradient(ellipse_at_center,rgba(188,232,81,0.16)_0%,transparent_65%)] pointer-events-none" />
    {/* Browser chrome */}
    <div className="relative rounded-sheet overflow-hidden bg-[#f4f4ef] ring-1 ring-white/10 shadow-[0_50px_120px_-30px_rgba(0,0,0,0.9)] text-neutral-900 text-left">
      <div className="flex items-center gap-2 px-4 h-9 bg-[#e9e9e3] border-b border-black/5">
        <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 flex-1 max-w-[260px] h-5 rounded-md bg-white/70 text-[10px] text-neutral-500 flex items-center px-2">partners.tamareen.app</span>
      </div>

      <div className="flex">
        {/* Sidebar */}
        {!compact && (
          <aside className="hidden md:flex flex-col w-[200px] shrink-0 bg-white border-r border-black/5 py-5 px-3">
            <div className="flex items-center gap-2 px-2 mb-6">
              <img src="/brand/tamareen-icon.svg" alt="" className="h-4" />
              <span className="text-[11px] font-bold tracking-tight">TAMAREEN</span>
              <span className="text-[9px] font-semibold bg-neutral-100 rounded px-1.5 py-0.5 text-neutral-500">Partners</span>
            </div>
            {nav.map((n) => (
              <div key={n.label} className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[12px] mb-0.5 ${n.active ? 'bg-neutral-100 font-semibold shadow-[inset_2px_0_0_#abe225]' : 'text-neutral-600'}`}>
                <n.icon className="w-3.5 h-3.5" />
                <span className="flex-1">{n.label}</span>
                {n.count && <span className="text-[10px] text-neutral-400">{n.count}</span>}
              </div>
            ))}
          </aside>
        )}

        {/* Main */}
        <div className="flex-1 min-w-0 p-4 md:p-6">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] text-neutral-500 mb-1">
                <span>Saturday, November 28</span>
                <span className="hidden sm:inline-flex items-center gap-1 bg-white border border-black/5 rounded-full px-2 py-0.5 font-medium text-neutral-700"><RefreshCw className="w-2.5 h-2.5" /> updated 12:51</span>
              </div>
              <h3 className="text-xl md:text-[28px] font-extrabold tracking-[-0.03em] leading-tight">Good afternoon, Studio.</h3>
            </div>
            <div className="hidden sm:flex items-center gap-3 shrink-0">
              <Moon className="w-4 h-4 text-neutral-400" />
              <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center text-[11px] font-bold">S</div>
            </div>
          </div>

          {/* Up next */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 mb-4">
            <div className="rounded-2xl bg-[#eef7d6] border border-brand-500/30 p-4">
              <p className="text-[10px] font-bold text-[#4d6b00]">Up next</p>
              <p className="text-base md:text-lg font-extrabold tracking-tight">Reformer Flow · 18:00</p>
              <p className="text-[11px] text-neutral-600">8 of 10 spots booked · 2 waiting to check in</p>
            </div>
            <div className="rounded-2xl bg-white border border-black/5 p-4 flex sm:flex-col items-center sm:items-start gap-3 sm:gap-0 sm:min-w-[110px]">
              <p className="text-[10px] text-neutral-500">Today</p>
              <p className="text-2xl font-extrabold leading-none sm:my-1">5</p>
              <p className="text-[10px] text-neutral-500">classes</p>
            </div>
          </div>

          {/* Stats */}
          <div className="rounded-2xl bg-white border border-black/5 p-4">
            <div className="flex items-center justify-between mb-3 gap-2">
              <p className="text-[13px] font-extrabold tracking-tight">This week</p>
              <div className="flex gap-1 text-[10px]">
                {['Today', 'This week', 'This month'].map((t, i) => (
                  <span key={t} className={`px-2.5 py-1 rounded-full ${i === 1 ? 'bg-neutral-900 text-white' : 'border border-black/10 text-neutral-600'} ${i === 2 ? 'hidden sm:inline' : ''}`}>{t}</span>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {stats.map((s) => (
                <div key={s.label} className={`rounded-xl p-3 border ${s.highlight ? 'bg-[#eef7d6] border-brand-500/40' : 'border-black/5'}`}>
                  <p className="text-[10px] font-semibold text-neutral-600">{s.label}</p>
                  <p className="text-lg md:text-xl font-extrabold tracking-tight">{s.value}</p>
                  <p className="text-[10px] font-semibold text-[#4d8a00] flex items-center gap-0.5"><TrendingUp className="w-2.5 h-2.5" />{s.delta}</p>
                </div>
              ))}
            </div>

            <div className={`grid gap-2.5 mt-2.5 ${compact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
              <div className="rounded-xl border border-black/5 p-3">
                <p className="text-[11px] font-bold mb-2">Earnings by class</p>
                {byClass.map((c) => (
                  <div key={c.name} className="flex items-center gap-2 text-[10px] mb-1.5">
                    <span className="w-24 truncate text-neutral-600">{c.name}</span>
                    <span className="flex-1 h-2 rounded-full bg-neutral-100 overflow-hidden"><span className="block h-full bg-brand-500 rounded-full" style={{ width: `${c.pct}%` }} /></span>
                    <span className="w-9 text-right font-semibold">{c.amt}</span>
                  </div>
                ))}
              </div>
              {!compact && (
                <div className="rounded-xl border border-black/5 p-3">
                  <p className="text-[11px] font-bold mb-2">Latest bookings</p>
                  {latest.map((b, i) => (
                    <div key={i} className="flex items-center justify-between text-[10px] py-1 border-b border-black/[0.04] last:border-0">
                      <span className="font-semibold">{b.who}</span>
                      <span className="text-neutral-500 flex-1 px-2 truncate">{b.cls}</span>
                      <span className="font-semibold text-[#4d8a00]">{b.cr} cr</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
    <p className="relative mt-3 text-[11px] text-white/40 text-center">Sample data for illustration</p>
  </div>
);

export default DashboardPreview;

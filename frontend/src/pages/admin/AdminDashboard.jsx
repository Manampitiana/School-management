import { Link } from 'react-router-dom';
import {
  UsersIcon, AcademicCapIcon, BuildingLibraryIcon, UserGroupIcon,
  BanknotesIcon, ExclamationTriangleIcon, CalendarDaysIcon,
  ChevronRightIcon, ArrowPathIcon, TrophyIcon, ClockIcon,
  ArrowTrendingUpIcon, ArrowTrendingDownIcon,
} from '@heroicons/react/24/outline';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { useCallback, useEffect, useState } from 'react';
import axiosClient from '../../services/axios';

const fmt = (n) => new Intl.NumberFormat('fr-MG').format(n ?? 0);

// ── Skeleton primitive ────────────────────────────────────────────────────────
function Sk({ className = '', style = {} }) {
  return (
    <div
      className={`animate-pulse bg-base-200 rounded-xl ${className}`}
      style={style}
    />
  );
}

// ── Dashboard Skeleton ────────────────────────────────────────────────────────
function AdminDashboardSkeleton() {
  return (
    <div className="p-4 lg:p-6 space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Sk className="h-7 w-48" />
          <Sk className="h-4 w-64" />
        </div>
        <Sk className="h-8 w-24 rounded-lg" />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card bg-base-100 border border-base-200 shadow-sm">
            <div className="card-body p-5 space-y-3">
              <div className="flex items-start justify-between">
                <Sk className="w-11 h-11 rounded-xl" />
                <Sk className="h-5 w-10 rounded-full" />
              </div>
              <Sk className="h-7 w-24" />
              <Sk className="h-4 w-20" />
              <Sk className="h-3 w-28" />
            </div>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-5 space-y-3">
            <div className="flex items-center justify-between">
              <Sk className="h-5 w-40" />
              <Sk className="h-4 w-28" />
            </div>
            <Sk className="h-4 w-48" />
            <div className="flex items-end gap-1 h-[200px] pt-4">
              {[60, 85, 45, 90, 70, 55, 95, 75, 80, 65, 88, 72].map((h, i) => (
                <div key={i} className="flex-1 flex flex-col justify-end">
                  <Sk
                    className="rounded-t-sm"
                    style={{ height: `${h}%`, animationDelay: `${i * 60}ms` }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-5 space-y-4">
            <Sk className="h-5 w-24" />
            <div className="flex flex-col items-center gap-4">
              <Sk className="w-32 h-32 rounded-full" />
              <div className="w-full space-y-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex justify-between">
                    <Sk className="h-4 w-16" />
                    <Sk className="h-4 w-20" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="card bg-base-100 border border-base-200 shadow-sm">
            <div className="card-body p-5 space-y-4">
              <div className="flex items-center justify-between">
                <Sk className="h-5 w-40" />
                <Sk className="h-4 w-16" />
              </div>
              <div className="flex items-end gap-2 h-[170px]">
                {[55, 80, 65, 90, 45, 75].map((h, j) => (
                  <div key={j} className="flex-1 flex flex-col justify-end">
                    <Sk
                      className="rounded-t-md"
                      style={{ height: `${h}%`, animationDelay: `${j * 80}ms` }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 3-column row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, col) => (
          <div key={col} className="card bg-base-100 border border-base-200 shadow-sm">
            <div className="card-body p-5 space-y-4">
              <div className="flex items-center justify-between">
                <Sk className="h-5 w-36" />
                <Sk className="h-4 w-14" />
              </div>
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, row) => (
                  <div key={row} className="flex items-center gap-3">
                    <Sk className="w-9 h-9 rounded-full shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <Sk className="h-3.5 w-3/4" />
                      <Sk className="h-3 w-1/2" />
                    </div>
                    <Sk className="h-4 w-10 shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom 2-column row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Array.from({ length: 2 }).map((_, col) => (
          <div key={col} className="card bg-base-100 border border-base-200 shadow-sm">
            <div className="card-body p-5 space-y-4">
              <div className="flex items-center justify-between">
                <Sk className="h-5 w-36" />
                <Sk className="h-4 w-12" />
              </div>
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, row) => (
                  <div key={row} className="flex items-center gap-3">
                    <Sk className="w-9 h-9 rounded-xl shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <Sk className="h-3.5 w-2/3" />
                      <Sk className="h-3 w-1/2" />
                    </div>
                    <Sk className="h-4 w-20 shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}

// ── Tooltip custom ────────────────────────────────────────────────────────────
function CTooltip({ active, payload, label, suffix = '' }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-base-100 border border-base-200 rounded-xl shadow-lg p-3 text-sm">
      <p className="font-bold text-base-content mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-semibold">
          {typeof p.value === 'number' && p.value > 1000 ? fmt(p.value) : p.value} {suffix}
        </p>
      ))}
    </div>
  );
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, sub, color, badge, badgeType = 'neutral' }) {
  const badgeColors = {
    up:      'bg-success/10 text-success',
    down:    'bg-error/10 text-error',
    neutral: 'bg-base-200 text-base-content/50',
  };
  return (
    <div className="card bg-base-100 border border-base-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="card-body p-5">
        <div className="flex items-start justify-between">
          <div className={`w-11 h-11 rounded-xl ${color} flex items-center justify-center shrink-0`}>
            {icon}
          </div>
          {badge !== undefined && (
            <span className={`text-xs font-bold px-2 py-1 rounded-full ${badgeColors[badgeType]}`}>
              {badge >= 0 ? '+' : ''}{badge}
            </span>
          )}
        </div>
        <p className="text-2xl font-extrabold text-base-content mt-3">{value}</p>
        <p className="text-sm font-semibold text-base-content/70">{label}</p>
        {sub && <p className="text-xs text-base-content/40 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
export default function AdminDashboard() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axiosClient.get('/admin/dashboard');
      setData(data);
    } catch {
      setError('Impossible de charger les statistiques');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // ── Skeleton ───────────────────────────────────────────────────────────────
  if (loading) return <AdminDashboardSkeleton />;

  // ── Error ──────────────────────────────────────────────────────────────────
  if (error) return (
    <div className="p-6">
      <div className="alert alert-error">
        <ExclamationTriangleIcon className="h-5 w-5" />
        <span>{error}</span>
        <button onClick={fetchData} className="btn btn-sm btn-ghost">Réessayer</button>
      </div>
    </div>
  );

  const {
    stats, finance, absences, monthly_payments, absence_curve,
    avg_by_class, recent_students, recent_payments,
    today_schedules, top_students, today, academic_year,
  } = data ?? {};

  const collRate  = finance?.collection_rate ?? 0;
  const collColor = collRate >= 80 ? 'text-success' : collRate >= 50 ? 'text-warning' : 'text-error';

  return (
    <div className="p-4 lg:p-6 space-y-6">

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-base-content">Tableau de bord</h1>
          <p className="text-sm text-base-content/50 mt-0.5">
            {academic_year?.name ?? 'Année scolaire active'} · {today}
          </p>
        </div>
        <button onClick={fetchData} className="btn btn-ghost btn-sm gap-1">
          <ArrowPathIcon className="h-4 w-4" /> Actualiser
        </button>
      </div>

      {/* ── KPI Cards ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<AcademicCapIcon className="h-5 w-5 text-primary-content" />}
          color="bg-primary" label="Élèves" value={fmt(stats?.total_students)}
          sub={`${stats?.total_classes} classes`}
          badge={stats?.student_change}
          badgeType={stats?.student_change > 0 ? 'up' : stats?.student_change < 0 ? 'down' : 'neutral'}
        />
        <StatCard
          icon={<UserGroupIcon className="h-5 w-5 text-secondary-content" />}
          color="bg-secondary" label="Enseignants" value={fmt(stats?.total_teachers)}
          sub={`${stats?.total_parents} parents actifs`}
          badge={stats?.new_teachers_this_month}
          badgeType={stats?.new_teachers_this_month > 0 ? 'up' : 'neutral'}
        />
        <StatCard
          icon={<BanknotesIcon className="h-5 w-5 text-success-content" />}
          color="bg-success" label="Collecté"
          value={`${fmt(finance?.total_paid)} Ar`}
          sub={<span className={collColor}>{collRate}% du prévu</span>}
        />
        <StatCard
          icon={<ExclamationTriangleIcon className="h-5 w-5 text-warning-content" />}
          color="bg-warning" label="Absences ce mois"
          value={fmt(absences?.this_month)}
          sub={`${absences?.unjustified ?? 0} non justifiées`}
        />
      </div>

      {/* ── Charts row 1 ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Paiements mensuels */}
        <div className="lg:col-span-2 card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-5">
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-extrabold text-base-content">Paiements mensuels</h2>
              <span className="text-xs text-base-content/40">12 derniers mois</span>
            </div>
            <p className="text-xs text-base-content/40 mb-4">
              Total collecté : <span className="font-bold text-success">{fmt(finance?.total_paid)} Ar</span>
            </p>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={monthly_payments ?? []} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="gPay" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="oklch(var(--p))" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="oklch(var(--p))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(var(--b2))" />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={<CTooltip suffix="Ar" />} />
                <Area type="monotone" dataKey="total" stroke="oklch(var(--p))"
                  fill="url(#gPay)" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Collecte donut */}
        <div className="card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-5">
            <h2 className="font-extrabold text-base-content mb-4">Collecte</h2>
            <div className="flex flex-col items-center gap-4">
              <div className="relative w-32 h-32">
                <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="oklch(var(--b2))" strokeWidth="12" />
                  <circle cx="60" cy="60" r="50" fill="none"
                    stroke={collRate >= 80 ? 'oklch(var(--su))' : collRate >= 50 ? 'oklch(var(--wa))' : 'oklch(var(--er))'}
                    strokeWidth="12"
                    strokeDasharray={`${2 * Math.PI * 50}`}
                    strokeDashoffset={`${2 * Math.PI * 50 * (1 - Math.min(collRate, 100) / 100)}`}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 1s ease' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`text-2xl font-extrabold ${collColor}`}>{collRate}%</span>
                  <span className="text-xs text-base-content/40">collecté</span>
                </div>
              </div>
              <div className="w-full space-y-2 text-sm">
                {[
                  { label: 'Prévu',    val: finance?.total_expected, cls: 'text-base-content' },
                  { label: 'Collecté', val: finance?.total_paid,     cls: 'text-success font-bold' },
                  { label: 'Restant',  val: finance?.total_pending,  cls: 'text-error font-bold' },
                ].map(({ label, val, cls }) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-base-content/60">{label}</span>
                    <span className={cls}>{fmt(val)} Ar</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Charts row 2 ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Courbe absences */}
        <div className="card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-extrabold text-base-content">Absences — 30 jours</h2>
              <Link to="/admin/absences" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                Gérer <ChevronRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
            <ResponsiveContainer width="100%" height={170}>
              <AreaChart data={absence_curve ?? []} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="gAbs" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="oklch(var(--wa))" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="oklch(var(--wa))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(var(--b2))" />
                <XAxis dataKey="label" tick={{ fontSize: 9 }} interval={6} />
                <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                <Tooltip content={<CTooltip suffix="abs." />} />
                <Area type="monotone" dataKey="total" stroke="oklch(var(--wa))"
                  fill="url(#gAbs)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Moyennes par classe */}
        <div className="card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-5">
            <h2 className="font-extrabold text-base-content mb-4">Moyenne par classe</h2>
            {(avg_by_class ?? []).length === 0 ? (
              <div className="flex items-center justify-center h-40 text-base-content/30 text-sm">
                Aucune note enregistrée
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={170}>
                <BarChart data={avg_by_class} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(var(--b2))" />
                  <XAxis dataKey="class_name" tick={{ fontSize: 10 }} />
                  <YAxis domain={[0, 20]} tick={{ fontSize: 10 }} />
                  <Tooltip content={<CTooltip suffix="/ 20" />} />
                  <Bar dataKey="avg_score" radius={[4, 4, 0, 0]}>
                    {(avg_by_class ?? []).map((entry, i) => (
                      <Cell key={i} fill={
                        entry.avg_score >= 12 ? 'oklch(var(--su))'
                        : entry.avg_score >= 8 ? 'oklch(var(--wa))'
                        : 'oklch(var(--er))'
                      } />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* ── 3-column row ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Cours aujourd'hui */}
        <div className="card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-extrabold flex items-center gap-2">
                <ClockIcon className="h-4 w-4 text-primary" /> {today}
              </h2>
              <Link to="/admin/schedules" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                EDT <ChevronRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
            {(today_schedules ?? []).length === 0 ? (
              <p className="text-center text-sm text-base-content/30 py-4">Aucun cours</p>
            ) : (
              <div className="space-y-2">
                {today_schedules.map(s => (
                  <div key={s.id} className="flex gap-3 items-start p-2 rounded-xl hover:bg-base-200/50 transition-colors">
                    <div className="text-xs text-base-content/40 w-20 shrink-0 pt-0.5 font-mono">
                      {s.start_time}–{s.end_time}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{s.subject}</p>
                      <p className="text-xs text-base-content/40 truncate">
                        {s.class_name} · {s.teacher_name}
                        {s.room ? ` · ${s.room}` : ''}
                      </p>
                    </div>
                    {s.color && (
                      <div className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                        style={{ backgroundColor: s.color }} />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Top élèves */}
        <div className="card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-5">
            <h2 className="font-extrabold flex items-center gap-2 mb-4">
              <TrophyIcon className="h-4 w-4 text-warning" /> Meilleurs élèves
            </h2>
            <div className="space-y-3">
              {(top_students ?? []).map((s, i) => (
                <div key={s.id} className="flex items-center gap-3">
                  <span className={`text-sm font-extrabold w-5 text-center shrink-0
                    ${i === 0 ? 'text-warning' : i === 1 ? 'text-base-content/50' : 'text-base-content/30'}`}>
                    {i + 1}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center text-xs font-extrabold text-primary shrink-0">
                    {s.avatar
                      ? <img src={`http://localhost:8000/storage/${s.avatar}`} className="w-full h-full rounded-full object-cover" alt="" />
                      : s.name?.charAt(0)?.toUpperCase()
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{s.name}</p>
                    <p className="text-xs text-base-content/40">{s.matricule}</p>
                  </div>
                  <span className={`text-sm font-extrabold
                    ${s.avg_score >= 15 ? 'text-success' : s.avg_score >= 12 ? 'text-primary' : 'text-warning'}`}>
                    {s.avg_score}
                  </span>
                </div>
              ))}
              {!(top_students?.length) && (
                <p className="text-center text-sm text-base-content/30 py-4">Aucune note</p>
              )}
            </div>
          </div>
        </div>

        {/* Occupation classes */}
        <div className="card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-extrabold flex items-center gap-2">
                <BuildingLibraryIcon className="h-4 w-4 text-secondary" /> Classes
              </h2>
              <Link to="/admin/classes" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                Voir <ChevronRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="space-y-2">
              {(data?.classes_occupation ?? []).map(c => (
                <div key={c.id} className="flex items-center gap-2">
                  <p className="text-sm font-semibold flex-1 truncate">{c.name}</p>
                  <div className="flex-1 bg-base-200 rounded-full h-1.5 max-w-20">
                    <div className="h-1.5 rounded-full bg-secondary transition-all duration-700"
                      style={{ width: `${Math.min((c.students_count / 40) * 100, 100)}%` }} />
                  </div>
                  <span className="text-xs font-bold text-base-content/60 w-6 text-right">
                    {c.students_count}
                  </span>
                </div>
              ))}
              {!(data?.classes_occupation?.length) && (
                <p className="text-center text-sm text-base-content/30 py-4">Aucune classe</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom 2-column row ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Élèves récents */}
        <div className="card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-extrabold">Derniers inscrits</h2>
              <Link to="/admin/students" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                Tous <ChevronRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="space-y-3">
              {(recent_students ?? []).map(s => (
                <div key={s.id} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center text-sm font-extrabold text-primary shrink-0">
                    {s.avatar
                      ? <img src={`http://localhost:8000/storage/${s.avatar}`} className="w-full h-full rounded-full object-cover" alt="" />
                      : s.name?.charAt(0)?.toUpperCase()
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{s.name}</p>
                    <p className="text-xs text-base-content/40">{s.class_name} · {s.matricule}</p>
                  </div>
                  <span className="text-xs text-base-content/30 whitespace-nowrap">
                    {new Date(s.created_at).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              ))}
              {!(recent_students?.length) && (
                <p className="text-center text-sm text-base-content/30 py-4">Aucun élève</p>
              )}
            </div>
          </div>
        </div>

        {/* Paiements récents */}
        <div className="card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-extrabold">Derniers paiements</h2>
              <Link to="/admin/payments" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                Tous <ChevronRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="space-y-3">
              {(recent_payments ?? []).map(p => (
                <div key={p.id} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-success/15 flex items-center justify-center shrink-0">
                    <BanknotesIcon className="h-4 w-4 text-success" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{p.student?.name}</p>
                    <p className="text-xs text-base-content/40 truncate">
                      {p.installment?.label ?? '—'}
                      {p.installment?.fee?.type ? ` · ${p.installment.fee.type}` : ''}
                    </p>
                  </div>
                  <span className="text-sm font-extrabold text-success whitespace-nowrap">
                    {fmt(p.amount)} Ar
                  </span>
                </div>
              ))}
              {!(recent_payments?.length) && (
                <p className="text-center text-sm text-base-content/30 py-4">Aucun paiement</p>
              )}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
// ── src/pages/admin/AdminStatistics.jsx ──────────────────────────────────────

import { useEffect, useState } from 'react';
import {
  AcademicCapIcon, ChartBarIcon, UsersIcon,
  CalendarDaysIcon, BanknotesIcon, ArrowTrendingUpIcon,
} from '@heroicons/react/24/outline';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import axiosClient from '../../services/axios';
import toast from 'react-hot-toast';

// ── Couleurs ──────────────────────────────────────────────────────────────────
const COLORS   = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
const TERM_CLR = { T1: '#3b82f6', T2: '#10b981', T3: '#f59e0b' };

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, sub, color = 'primary' }) {
  const colors = {
    primary: 'bg-primary/10 text-primary',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/10 text-warning',
    error:   'bg-error/10 text-error',
  };
  return (
    <div className="card bg-base-100 border border-base-200 shadow-sm">
      <div className="card-body p-4 flex-row items-center gap-4">
        <div className={`p-3 rounded-xl ${colors[color]}`}>{icon}</div>
        <div>
          <p className="text-xl font-extrabold">{value}</p>
          <p className="text-sm font-semibold text-base-content/70">{label}</p>
          {sub && <p className="text-xs text-base-content/40">{sub}</p>}
        </div>
      </div>
    </div>
  );
}

// ── Section Card ──────────────────────────────────────────────────────────────
function Section({ title, icon, children }) {
  return (
    <div className="card bg-base-100 border border-base-200 shadow-sm">
      <div className="card-body p-5">
        <h2 className="font-extrabold flex items-center gap-2 mb-4">
          {icon} {title}
        </h2>
        {children}
      </div>
    </div>
  );
}

// ── Appreciation Badge ────────────────────────────────────────────────────────
function AppBadge({ avg }) {
  const color = avg >= 16 ? 'badge-success' : avg >= 12 ? 'badge-info' : avg >= 10 ? 'badge-warning' : 'badge-error';
  const label = avg >= 16 ? 'Très bien' : avg >= 12 ? 'Bien' : avg >= 10 ? 'Passable' : 'Insuffisant';
  return <span className={`badge badge-sm ${color}`}>{label}</span>;
}

// ══════════════════════════════════════════════════════════════════════════════
export default function AdminStatistics() {
  const [tab,       setTab]       = useState('overview'); // overview | grades | absences
  const [term,      setTerm]      = useState('all');
  const [overview,  setOverview]  = useState(null);
  const [grades,    setGrades]    = useState(null);
  const [absences,  setAbsences]  = useState(null);
  const [loading,   setLoading]   = useState(true);

  // Fetch overview au démarrage
  useEffect(() => {
    setLoading(true);
    axiosClient.get('/statistics/overview')
      .then(({ data }) => setOverview(data))
      .catch(() => toast.error('Erreur chargement statistiques'))
      .finally(() => setLoading(false));
  }, []);

  // Fetch grades quand tab change
  useEffect(() => {
    if (tab !== 'grades') return;
    setLoading(true);
    axiosClient.get(`/statistics/grades?term=${term}`)
      .then(({ data }) => setGrades(data))
      .catch(() => toast.error('Erreur'))
      .finally(() => setLoading(false));
  }, [tab, term]);

  // Fetch absences
  useEffect(() => {
    if (tab !== 'absences') return;
    setLoading(true);
    axiosClient.get('/statistics/absences')
      .then(({ data }) => setAbsences(data))
      .catch(() => toast.error('Erreur'))
      .finally(() => setLoading(false));
  }, [tab]);

  const fmt = (n) => Number(n ?? 0).toLocaleString('fr-FR');

  return (
    <div className="p-4 lg:p-6 space-y-5">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <ChartBarIcon className="h-6 w-6 text-primary" />
          Statistiques
        </h1>
        <p className="text-sm text-base-content/50">
          Analyse détaillée — {overview?.academic_year?.name ?? '...'}
        </p>
      </div>

      {/* Tabs */}
      <div className="tabs tabs-boxed bg-base-200 w-fit">
        {[
          { key: 'overview',  label: 'Vue d\'ensemble', icon: <ArrowTrendingUpIcon className="h-4 w-4" /> },
          { key: 'grades',    label: 'Notes',           icon: <AcademicCapIcon className="h-4 w-4" />    },
          { key: 'absences',  label: 'Absences',        icon: <CalendarDaysIcon className="h-4 w-4" />   },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`tab gap-1.5 ${tab === t.key ? 'tab-active' : ''}`}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="flex justify-center py-16">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* TAB OVERVIEW                                                          */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {!loading && tab === 'overview' && overview && (
        <div className="space-y-5">

          {/* Finance KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={<BanknotesIcon className="h-5 w-5" />} color="success"
              label="Total collecté"
              value={`${fmt(overview.finance_summary.total_paid)} Ar`}
              sub={`Taux: ${overview.finance_summary.collection_rate}%`} />
            <StatCard icon={<BanknotesIcon className="h-5 w-5" />} color="warning"
              label="Reste à collecter"
              value={`${fmt(overview.finance_summary.total_pending)} Ar`}
              sub={`Prévu: ${fmt(overview.finance_summary.total_expected)} Ar`} />
            <StatCard icon={<UsersIcon className="h-5 w-5" />} color="primary"
              label="Taux réussite T1"
              value={`${overview.success_rates[0]?.success_rate ?? 0}%`}
              sub={`${overview.success_rates[0]?.passing ?? 0}/${overview.success_rates[0]?.total ?? 0} élèves`} />
            <StatCard icon={<CalendarDaysIcon className="h-5 w-5" />} color="error"
              label="Absences totales"
              value={overview.absence_by_month.reduce((s, m) => s + m.total, 0)}
              sub="Cette année scolaire" />
          </div>

          {/* Taux réussite par trimestre */}
          <Section title="Taux de réussite par trimestre" icon={<AcademicCapIcon className="h-5 w-5 text-primary" />}>
            <div className="grid grid-cols-3 gap-4 mb-4">
              {overview.success_rates.map(sr => (
                <div key={sr.term} className="text-center bg-base-200/50 rounded-xl p-4">
                  <p className="text-xs text-base-content/50 font-semibold mb-1">{sr.term}</p>
                  <p className="text-3xl font-extrabold" style={{ color: TERM_CLR[sr.term] }}>
                    {sr.success_rate}%
                  </p>
                  <p className="text-xs text-base-content/50 mt-1">
                    {sr.passing} reçus / {sr.total} élèves
                  </p>
                  {/* Progress bar */}
                  <div className="w-full bg-base-300 rounded-full h-2 mt-2">
                    <div className="h-2 rounded-full transition-all"
                      style={{ width: `${sr.success_rate}%`, background: TERM_CLR[sr.term] }} />
                  </div>
                </div>
              ))}
            </div>
          </Section>

          {/* Effectifs par classe */}
          <Section title="Effectifs par classe" icon={<UsersIcon className="h-5 w-5 text-info" />}>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={overview.students_by_class} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="class" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => [`${v} élèves`]} />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Élèves" />
              </BarChart>
            </ResponsiveContainer>
          </Section>

          {/* Absences par mois */}
          <Section title="Absences par mois" icon={<CalendarDaysIcon className="h-5 w-5 text-error" />}>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={overview.absence_by_month} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="total" stroke="#ef4444" name="Total" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="justified" stroke="#10b981" name="Justifiées" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="unjustified" stroke="#f59e0b" name="Non justifiées" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </Section>

          {/* Finance par mois */}
          <Section title="Collecte mensuelle" icon={<BanknotesIcon className="h-5 w-5 text-success" />}>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={overview.finance_by_month} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(v) => [`${fmt(v)} Ar`]} />
                <Bar dataKey="total" fill="#10b981" radius={[4, 4, 0, 0]} name="Collecté (Ar)" />
              </BarChart>
            </ResponsiveContainer>
          </Section>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* TAB GRADES                                                            */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {!loading && tab === 'grades' && grades && (
        <div className="space-y-5">

          {/* Filtre trimestre */}
          <div className="tabs tabs-boxed bg-base-200 w-fit">
            {['all', 'T1', 'T2', 'T3'].map(t => (
              <button key={t} onClick={() => setTerm(t)}
                className={`tab ${term === t ? 'tab-active' : ''}`}>
                {t === 'all' ? 'Tous trimestres' : t}
              </button>
            ))}
          </div>

          {/* Moyenne par classe */}
          <Section title="Moyenne par classe" icon={<ChartBarIcon className="h-5 w-5 text-primary" />}>
            <div className="overflow-x-auto">
              <table className="table table-sm">
                <thead className="bg-base-200/50 text-xs text-base-content/50">
                  <tr>
                    <th>Classe</th><th>Niveau</th>
                    <th className="text-center">Élèves</th>
                    <th className="text-center">Moyenne</th>
                    <th>Appréciation</th>
                  </tr>
                </thead>
                <tbody>
                  {grades.by_class.sort((a,b) => b.avg - a.avg).map(c => (
                    <tr key={c.class_id} className="hover">
                      <td className="font-semibold">{c.class_name}</td>
                      <td className="text-base-content/60 text-sm">{c.level}</td>
                      <td className="text-center">{c.students}</td>
                      <td className="text-center">
                        <span className={`font-bold text-lg ${c.avg >= 10 ? 'text-success' : 'text-error'}`}>
                          {c.avg?.toFixed(2)}
                        </span>
                        <span className="text-xs text-base-content/40">/20</span>
                      </td>
                      <td><AppBadge avg={c.avg} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          {/* Moyenne par matière */}
          <Section title="Moyenne par matière" icon={<AcademicCapIcon className="h-5 w-5 text-secondary" />}>
            <ResponsiveContainer width="100%" height={Math.max(200, grades.by_subject.length * 40)}>
              <BarChart data={grades.by_subject} layout="vertical" margin={{ top: 5, right: 30, left: 60, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis type="number" domain={[0, 20]} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="subject" tick={{ fontSize: 11 }} width={80} />
                <Tooltip formatter={(v) => [`${v?.toFixed(2)}/20`]} />
                <Bar dataKey="avg" radius={[0, 4, 4, 0]} name="Moyenne">
                  {grades.by_subject.map((s, i) => (
                    <Cell key={i} fill={s.avg >= 10 ? '#10b981' : '#ef4444'} />
                  ))}
                </Bar>
                {/* Ligne passage */}
                <Bar dataKey={() => 10} fill="transparent" stroke="#f59e0b" strokeDasharray="4 4" />
              </BarChart>
            </ResponsiveContainer>
          </Section>

          {/* Distribution + Top élèves */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

            {/* Distribution */}
            <Section title="Distribution des moyennes" icon={<ChartBarIcon className="h-5 w-5 text-warning" />}>
              {Object.keys(grades.distribution).length === 0 ? (
                <p className="text-center text-base-content/40 py-8">Aucune donnée</p>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart
                    data={['0-8','8-10','10-12','12-14','14-16','16-20'].map(r => ({
                      range: r,
                      count: grades.distribution[r] ?? 0,
                    }))}
                    margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="range" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v) => [`${v} élève(s)`]} />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]} name="Élèves">
                      {['0-8','8-10','10-12','12-14','14-16','16-20'].map((r, i) => (
                        <Cell key={i} fill={['#ef4444','#f59e0b','#3b82f6','#06b6d4','#10b981','#059669'][i]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Section>

            {/* Top élèves */}
            <Section title="Top 10 élèves" icon={<UsersIcon className="h-5 w-5 text-success" />}>
              <div className="space-y-2">
                {grades.top_students.map((s, i) => (
                  <div key={s.student_id} className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                      ${i === 0 ? 'bg-yellow-400 text-yellow-900' : i === 1 ? 'bg-gray-300 text-gray-700' : i === 2 ? 'bg-orange-400 text-orange-900' : 'bg-base-200 text-base-content/50'}`}>
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{s.name}</p>
                      <p className="text-xs text-base-content/40">{s.matricule}</p>
                    </div>
                    <span className={`font-bold ${s.avg >= 10 ? 'text-success' : 'text-error'}`}>
                      {s.avg?.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </Section>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* TAB ABSENCES                                                          */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {!loading && tab === 'absences' && absences && (
        <div className="space-y-5">

          {/* Par classe */}
          <Section title="Absences par classe" icon={<ChartBarIcon className="h-5 w-5 text-error" />}>
            <div className="overflow-x-auto">
              <table className="table table-sm">
                <thead className="bg-base-200/50 text-xs text-base-content/50">
                  <tr>
                    <th>Classe</th>
                    <th className="text-center">Total</th>
                    <th className="text-center">Justifiées</th>
                    <th className="text-center">Non justifiées</th>
                    <th className="text-center">Taux NJ</th>
                  </tr>
                </thead>
                <tbody>
                  {absences.by_class.sort((a,b) => b.total - a.total).map(c => (
                    <tr key={c.class_id} className="hover">
                      <td className="font-semibold">{c.class_name}</td>
                      <td className="text-center font-bold">{c.total}</td>
                      <td className="text-center text-success">{c.justified}</td>
                      <td className="text-center text-error">{c.unjustified}</td>
                      <td className="text-center">
                        <span className={`badge badge-sm ${c.rate > 50 ? 'badge-error' : c.rate > 25 ? 'badge-warning' : 'badge-success'}`}>
                          {c.rate}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          {/* Par jour + Élèves les plus absents */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

            <Section title="Absences par jour" icon={<CalendarDaysIcon className="h-5 w-5 text-warning" />}>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={absences.by_day} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="total" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Absences" />
                </BarChart>
              </ResponsiveContainer>
            </Section>

            <Section title="Élèves les plus absents" icon={<UsersIcon className="h-5 w-5 text-error" />}>
              <div className="space-y-2">
                {absences.most_absent.map((s, i) => (
                  <div key={s.student_id} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-error/10 flex items-center justify-center text-xs font-bold text-error">
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{s.name}</p>
                      <p className="text-xs text-base-content/40">{s.matricule}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-error">{s.total}</p>
                      <p className="text-xs text-base-content/40">{s.unjustified} NJ</p>
                    </div>
                  </div>
                ))}
                {absences.most_absent.length === 0 && (
                  <p className="text-center text-base-content/40 py-4">Aucune absence</p>
                )}
              </div>
            </Section>
          </div>
        </div>
      )}
    </div>
  );
}
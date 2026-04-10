// ── src/pages/superadmin/SuperAdminRevenue.jsx ────────────────────────────────

import { useEffect, useState } from 'react';
import {
  CurrencyDollarIcon, ArrowTrendingUpIcon, BuildingLibraryIcon,
  CalendarDaysIcon, ChartBarIcon,
} from '@heroicons/react/24/outline';
import axiosClient from '../../services/axios';
import toast from 'react-hot-toast';

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, sub, color = 'primary' }) {
  const colors = {
    primary: 'bg-primary/10 text-primary',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/10 text-warning',
    info:    'bg-info/10 text-info',
  };
  return (
    <div className="card bg-base-100 border border-base-200 shadow-sm">
      <div className="card-body p-5">
        <div className={`w-10 h-10 rounded-xl ${colors[color]} flex items-center justify-center mb-3`}>
          {icon}
        </div>
        <p className="text-2xl font-extrabold text-base-content">{value}</p>
        <p className="text-sm font-semibold text-base-content/70">{label}</p>
        {sub && <p className="text-xs text-base-content/40 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

// ── Mini Bar Chart ────────────────────────────────────────────────────────────
function MiniBarChart({ data }) {
  if (!data?.length) return (
    <div className="flex items-center justify-center h-32 text-base-content/30 text-sm">
      Pas de données
    </div>
  );

  const max = Math.max(...data.map(d => d.mrr ?? d.count ?? 0));
  const months = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];

  return (
    <div className="flex items-end gap-1.5 h-32 px-2">
      {data.map((d, i) => {
        const val   = d.mrr ?? d.count ?? 0;
        const pct   = max > 0 ? (val / max) * 100 : 0;
        const month = months[(d.month ?? 1) - 1];
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-1 group relative">
            {/* Tooltip */}
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-base-content text-base-100
              text-xs rounded px-2 py-1 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10">
              {d.mrr != null ? `${val.toLocaleString()} Ar` : `${val} écoles`}
            </div>
            <div className="w-full bg-primary/20 rounded-t-sm transition-all hover:bg-primary/40"
              style={{ height: `${Math.max(pct, 4)}%` }} />
            <span className="text-xs text-base-content/40 truncate w-full text-center">{month}</span>
          </div>
        );
      })}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
export default function SuperAdminRevenue() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosClient.get('/superadmin/revenue')
      .then(({ data }) => setData(data))
      .catch(() => toast.error('Erreur chargement revenus'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex justify-center py-20">
      <span className="loading loading-spinner loading-lg text-primary" />
    </div>
  );

  const mrr = data?.mrr ?? 0;
  const arr = data?.arr ?? 0;

  // Objectif: 50 écoles × 49000 Ar = 2,450,000 Ar MRR
  const TARGET_MRR   = 2450000;
  const progressPct  = Math.min(Math.round((mrr / TARGET_MRR) * 100), 100);

  // Total écoles payantes
  const payingSchools = data?.by_plan
    ?.filter(p => p.slug !== 'starter')
    ?.reduce((sum, p) => sum + (p.active_count ?? 0), 0) ?? 0;

  return (
    <div className="p-4 lg:p-6 space-y-5">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div>
        <h1 className="text-2xl font-extrabold text-base-content flex items-center gap-2">
          <CurrencyDollarIcon className="h-6 w-6 text-success" />
          Revenus & Croissance
        </h1>
        <p className="text-sm text-base-content/50">Suivi financier de la plateforme</p>
      </div>

      {/* ── KPI Cards ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<CurrencyDollarIcon className="h-5 w-5" />}
          label="MRR" color="success"
          value={`${mrr.toLocaleString()} Ar`}
          sub="Revenu mensuel récurrent" />
        <StatCard
          icon={<ArrowTrendingUpIcon className="h-5 w-5" />}
          label="ARR" color="primary"
          value={`${arr.toLocaleString()} Ar`}
          sub="Revenu annuel projeté" />
        <StatCard
          icon={<BuildingLibraryIcon className="h-5 w-5" />}
          label="Écoles payantes" color="warning"
          value={payingSchools}
          sub="Abonnements actifs payants" />
        <StatCard
          icon={<ChartBarIcon className="h-5 w-5" />}
          label="Objectif MRR" color="info"
          value={`${progressPct}%`}
          sub={`Cible: ${TARGET_MRR.toLocaleString()} Ar`} />
      </div>

      {/* ── Progress objectif ───────────────────────────────────────────── */}
      <div className="card bg-base-100 border border-base-200 shadow-sm">
        <div className="card-body p-5">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-extrabold">Progression vers l'objectif</h2>
            <span className="text-sm text-base-content/50">
              {mrr.toLocaleString()} / {TARGET_MRR.toLocaleString()} Ar
            </span>
          </div>
          <div className="w-full bg-base-200 rounded-full h-4 overflow-hidden">
            <div
              className={`h-4 rounded-full transition-all duration-500 ${
                progressPct >= 100 ? 'bg-success' :
                progressPct >= 50  ? 'bg-primary' : 'bg-warning'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-base-content/40 mt-1">
            <span>0 Ar</span>
            <span className="text-primary font-semibold">{progressPct}% atteint</span>
            <span>{TARGET_MRR.toLocaleString()} Ar</span>
          </div>
          <p className="text-xs text-base-content/40 mt-2">
            Objectif: 50 écoles × 49 000 Ar/mois (plan Établissement)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* ── Répartition par plan ─────────────────────────────────────── */}
        <div className="card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-5">
            <h2 className="font-extrabold mb-4">Répartition par plan</h2>
            <div className="space-y-4">
              {data?.by_plan?.map(p => {
                const revenue = p.revenue ?? (p.price * p.active_count);
                const pct     = mrr > 0 ? Math.round((revenue / mrr) * 100) : 0;
                const colors  = {
                  starter:       { bar: 'bg-base-content/20', badge: 'badge-ghost'   },
                  etablissement: { bar: 'bg-primary',          badge: 'badge-primary' },
                  reseau:        { bar: 'bg-secondary',        badge: 'badge-secondary'},
                };
                const c = colors[p.slug] ?? { bar: 'bg-primary', badge: 'badge-ghost' };
                return (
                  <div key={p.slug}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className={`badge badge-sm ${c.badge}`}>{p.name}</span>
                        <span className="text-sm text-base-content/60">
                          {p.active_count} école{p.active_count !== 1 ? 's' : ''}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold">
                          {revenue > 0 ? `${revenue.toLocaleString()} Ar` : 'Gratuit'}
                        </span>
                        {revenue > 0 && (
                          <span className="text-xs text-base-content/40 ml-1">({pct}%)</span>
                        )}
                      </div>
                    </div>
                    <div className="w-full bg-base-200 rounded-full h-2">
                      <div className={`${c.bar} h-2 rounded-full transition-all`}
                        style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Évolution MRR par mois ───────────────────────────────────── */}
        <div className="card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-5">
            <h2 className="font-extrabold mb-1">Évolution MRR</h2>
            <p className="text-xs text-base-content/40 mb-4">Revenus cumulés par mois</p>
            <MiniBarChart data={data?.mrr_evolution} />
          </div>
        </div>
      </div>

      {/* ── Croissance écoles par mois ───────────────────────────────────── */}
      {data?.monthly_growth?.length > 0 && (
        <div className="card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-5">
            <h2 className="font-extrabold mb-1">Nouvelles écoles par mois</h2>
            <p className="text-xs text-base-content/40 mb-4">Inscriptions cumulées</p>
            <MiniBarChart data={data.monthly_growth} />
          </div>
        </div>
      )}

      {/* ── Table détail plans ───────────────────────────────────────────── */}
      <div className="card bg-base-100 border border-base-200 shadow-sm">
        <div className="card-body p-5">
          <h2 className="font-extrabold mb-4">Détail par plan</h2>
          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead className="bg-base-200/50 text-xs text-base-content/50">
                <tr>
                  <th>Plan</th>
                  <th className="text-right">Prix/mois</th>
                  <th className="text-center">Écoles actives</th>
                  <th className="text-right">Revenu mensuel</th>
                  <th className="text-right">Revenu annuel</th>
                </tr>
              </thead>
              <tbody>
                {data?.by_plan?.map(p => {
                  const revenue = p.revenue ?? (p.price * p.active_count);
                  return (
                    <tr key={p.slug} className="hover">
                      <td>
                        <span className="font-semibold">{p.name}</span>
                      </td>
                      <td className="text-right text-sm">
                        {p.price > 0 ? `${p.price.toLocaleString()} Ar` : 'Gratuit'}
                      </td>
                      <td className="text-center">
                        <span className="font-bold text-primary">{p.active_count}</span>
                      </td>
                      <td className="text-right font-semibold text-success">
                        {revenue > 0 ? `${revenue.toLocaleString()} Ar` : '—'}
                      </td>
                      <td className="text-right text-sm text-base-content/60">
                        {revenue > 0 ? `${(revenue * 12).toLocaleString()} Ar` : '—'}
                      </td>
                    </tr>
                  );
                })}
                {/* Total row */}
                <tr className="font-bold border-t-2 border-base-300 bg-base-200/30">
                  <td colSpan={3} className="text-right text-sm">Total MRR</td>
                  <td className="text-right text-success">{mrr.toLocaleString()} Ar</td>
                  <td className="text-right text-primary">{arr.toLocaleString()} Ar</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

    </div>
  );
}
// ── src/pages/superadmin/SuperAdminDashboard.jsx — Responsive ─────────────────

import { useEffect, useState } from 'react';
import {
  BuildingLibraryIcon, AcademicCapIcon, CurrencyDollarIcon,
  ExclamationTriangleIcon, CheckCircleIcon, ClockIcon,
  MagnifyingGlassIcon, EllipsisVerticalIcon, NoSymbolIcon, ArrowPathIcon,
} from '@heroicons/react/24/outline';
import axiosClient from '../../services/axios';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

function StatCard({ icon, label, value, sub, color = 'primary' }) {
  const colors = {
    primary: 'bg-primary/10 text-primary',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/10 text-warning',
    error:   'bg-error/10 text-error',
    info:    'bg-info/10 text-info',
  };
  return (
    <div className="card bg-base-100 border border-base-200 shadow-sm">
      <div className="card-body p-4 flex-row items-center gap-3">
        <div className={`p-2.5 rounded-xl ${colors[color]} shrink-0`}>{icon}</div>
        <div className="min-w-0">
          <p className="text-xl lg:text-2xl font-extrabold text-base-content truncate">{value}</p>
          <p className="text-xs lg:text-sm font-semibold text-base-content/70 truncate">{label}</p>
          {sub && <p className="text-xs text-base-content/40 truncate">{sub}</p>}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    active:    { label: 'Actif',    cls: 'badge-success' },
    trial:     { label: 'Essai',    cls: 'badge-warning' },
    suspended: { label: 'Suspendu', cls: 'badge-error'   },
    cancelled: { label: 'Annulé',   cls: 'badge-ghost'   },
    none:      { label: 'Sans plan',cls: 'badge-ghost'   },
  };
  const { label, cls } = map[status] ?? { label: status, cls: 'badge-ghost' };
  return <span className={`badge badge-sm ${cls}`}>{label}</span>;
}

export default function SuperAdminDashboard() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab,     setTab]     = useState('overview');
  const [schools,  setSchools]  = useState([]);
  const [search,   setSearch]   = useState('');
  const [filter,   setFilter]   = useState('all');
  const [schLoad,  setSchLoad]  = useState(false);
  const [page,     setPage]     = useState(1);
  const [meta,     setMeta]     = useState(null);
  const [suspendModal,  setSuspendModal]  = useState(null);
  const [suspendReason, setSuspendReason] = useState('');

  useEffect(() => {
    axiosClient.get('/superadmin/dashboard')
      .then(({ data }) => setData(data))
      .catch(() => toast.error('Erreur chargement dashboard'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (tab !== 'schools') return;
    setSchLoad(true);
    const params = new URLSearchParams({ page });
    if (search) params.set('search', search);
    if (filter !== 'all') params.set('status', filter);
    axiosClient.get(`/superadmin/schools?${params}`)
      .then(({ data }) => { setSchools(data.data); setMeta(data.meta ?? data); })
      .catch(() => toast.error('Erreur'))
      .finally(() => setSchLoad(false));
  }, [tab, search, filter, page]);

  const handleSuspend = async () => {
    try {
      await axiosClient.post(`/superadmin/schools/${suspendModal.id}/suspend`, { reason: suspendReason });
      toast.success(`${suspendModal.school_name} suspendue`);
      setSuspendModal(null); setSuspendReason('');
      setSchools(s => s.map(sc => sc.id === suspendModal.id ? { ...sc, sub_status: 'suspended' } : sc));
    } catch { toast.error('Erreur suspension'); }
  };

  const handleReactivate = async (school) => {
    try {
      await axiosClient.post(`/superadmin/schools/${school.id}/reactivate`);
      toast.success(`${school.school_name} réactivée`);
      setSchools(s => s.map(sc => sc.id === school.id ? { ...sc, sub_status: 'active' } : sc));
    } catch { toast.error('Erreur'); }
  };

  if (loading) return (
    <div className="flex justify-center py-20">
      <span className="loading loading-spinner loading-lg text-primary" />
    </div>
  );

  const s = data?.stats ?? {};

  return (
    <div className="p-3 lg:p-6 space-y-4 lg:space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl lg:text-2xl font-extrabold flex items-center gap-2">
            <span className="badge badge-error badge-sm">SA</span>
            Super Admin
          </h1>
          <p className="text-xs lg:text-sm text-base-content/50">Vue globale de la plateforme</p>
        </div>
        <div className="badge badge-outline gap-1 text-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
          <span className="hidden sm:inline">Plateforme opérationnelle</span>
          <span className="sm:hidden">OK</span>
        </div>
      </div>

      {/* Tabs — scrollable sur mobile */}
      <div className="overflow-x-auto">
        <div className="tabs tabs-boxed bg-base-200 w-fit min-w-full sm:min-w-0">
          {[
            { key: 'overview', label: 'Vue d\'ensemble' },
            { key: 'schools',  label: `Écoles (${s.total_schools ?? 0})` },
            { key: 'revenue',  label: 'Revenus' },
          ].map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`tab text-sm ${tab === t.key ? 'tab-active' : ''}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── TAB OVERVIEW ──────────────────────────────────────────────────── */}
      {tab === 'overview' && (
        <div className="space-y-4 lg:space-y-5">

          {/* Stats — 2 cols mobile, 4 cols desktop */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
            <StatCard icon={<BuildingLibraryIcon className="h-5 w-5" />}
              label="Écoles totales" value={s.total_schools ?? 0}
              sub={`${s.active_schools ?? 0} actives`} color="primary" />
            <StatCard icon={<ClockIcon className="h-5 w-5" />}
              label="En essai" value={s.trial_schools ?? 0}
              sub={`${s.expired_trials ?? 0} expirés`} color="warning" />
            <StatCard icon={<AcademicCapIcon className="h-5 w-5" />}
              label="Élèves total" value={s.total_students ?? 0}
              sub={`${s.total_teachers ?? 0} enseignants`} color="info" />
            <StatCard icon={<CurrencyDollarIcon className="h-5 w-5" />}
              label="MRR" value={s.mrr_formatted ?? '0 Ar'}
              sub={`ARR: ${((s.mrr ?? 0) * 12).toLocaleString()} Ar`} color="success" />
          </div>

          {/* Répartition par plan */}
          {data?.by_plan?.length > 0 && (
            <div className="card bg-base-100 border border-base-200 shadow-sm">
              <div className="card-body p-4 lg:p-5">
                <h2 className="font-extrabold mb-3 text-sm lg:text-base">Répartition par plan</h2>
                <div className="grid grid-cols-3 gap-2 lg:gap-3">
                  {data.by_plan.map(p => (
                    <div key={p.slug} className="bg-base-200/50 rounded-xl p-3 text-center">
                      <p className="text-lg lg:text-xl font-extrabold text-primary">{p.count}</p>
                      <p className="font-semibold text-xs lg:text-sm">{p.name}</p>
                      <p className="text-xs text-base-content/50 hidden sm:block">
                        {p.revenue > 0 ? `${p.revenue.toLocaleString()} Ar/mois` : 'Gratuit'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Écoles récentes */}
          <div className="card bg-base-100 border border-base-200 shadow-sm">
            <div className="card-body p-4 lg:p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-extrabold text-sm lg:text-base">Dernières inscriptions</h2>
                <button onClick={() => setTab('schools')} className="btn btn-xs btn-ghost">Voir tout →</button>
              </div>
              {/* Mobile: cards / Desktop: table */}
              <div className="sm:hidden space-y-2">
                {data?.recent_schools?.map(sc => (
                  <div key={sc.id} className="flex items-center justify-between p-3 bg-base-200/50 rounded-xl">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">{sc.school_name ?? sc.name}</p>
                      <p className="text-xs text-base-content/50 truncate">{sc.email}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0 ml-2">
                      <StatusBadge status={sc.status} />
                      <span className="text-xs text-base-content/40">{sc.created_at}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="hidden sm:block overflow-x-auto">
                <table className="table table-sm">
                  <thead>
                    <tr className="text-base-content/50 text-xs">
                      <th>École</th><th>Admin</th><th>Plan</th><th>Statut</th><th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.recent_schools?.map(sc => (
                      <tr key={sc.id} className="hover">
                        <td className="font-semibold">{sc.school_name ?? sc.name}</td>
                        <td className="text-base-content/60 text-xs">{sc.email}</td>
                        <td><span className="badge badge-xs badge-outline">{sc.plan}</span></td>
                        <td><StatusBadge status={sc.status} /></td>
                        <td className="text-xs text-base-content/50">{sc.created_at}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB SCHOOLS ───────────────────────────────────────────────────── */}
      {tab === 'schools' && (
        <div className="space-y-3 lg:space-y-4">

          {/* Filtres */}
          <div className="flex flex-col sm:flex-row gap-2 lg:gap-3">
            <label className="input input-bordered input-sm flex items-center gap-2 flex-1">
              <MagnifyingGlassIcon className="h-4 w-4 text-base-content/40 shrink-0" />
              <input type="text" placeholder="Rechercher..."
                value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
                className="grow text-sm" />
            </label>
            <div className="overflow-x-auto">
              <div className="tabs tabs-boxed bg-base-200 w-fit">
                {[
                  { key: 'all',       label: 'Tous'      },
                  { key: 'active',    label: 'Actifs'    },
                  { key: 'trial',     label: 'Essai'     },
                  { key: 'suspended', label: 'Suspendus' },
                ].map(f => (
                  <button key={f.key} onClick={() => { setFilter(f.key); setPage(1); }}
                    className={`tab tab-sm text-xs ${filter === f.key ? 'tab-active' : ''}`}>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Liste — cards mobile / table desktop */}
          {schLoad ? (
            <div className="flex justify-center py-10">
              <span className="loading loading-spinner loading-md text-primary" />
            </div>
          ) : schools.length === 0 ? (
            <div className="text-center py-12 text-base-content/40 text-sm">Aucune école trouvée</div>
          ) : (
            <>
              {/* Mobile cards */}
              <div className="sm:hidden space-y-2">
                {schools.map(sc => (
                  <div key={sc.id} className="card bg-base-100 border border-base-200 shadow-sm">
                    <div className="card-body p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold truncate">{sc.school_name ?? '—'}</p>
                          <p className="text-xs text-base-content/50 truncate">{sc.email}</p>
                        </div>
                        <StatusBadge status={sc.sub_status} />
                      </div>
                      <div className="flex items-center gap-3 mt-2 text-xs text-base-content/60">
                        <span>{sc.student_count} élèves</span>
                        <span>·</span>
                        <span>{sc.teacher_count} profs</span>
                        <span>·</span>
                        <span className="badge badge-xs badge-outline">{sc.plan}</span>
                      </div>
                      <div className="flex gap-2 mt-3">
                        {sc.sub_status !== 'suspended' ? (
                          <button onClick={() => setSuspendModal(sc)}
                            className="btn btn-error btn-xs flex-1">Suspendre</button>
                        ) : (
                          <button onClick={() => handleReactivate(sc)}
                            className="btn btn-success btn-xs flex-1">Réactiver</button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop table */}
              <div className="hidden sm:block card bg-base-100 border border-base-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="table">
                    <thead className="bg-base-200/50 text-xs text-base-content/50">
                      <tr>
                        <th>École</th><th>Contacts</th>
                        <th className="text-center">Élèves</th>
                        <th>Plan</th><th>Statut</th>
                        <th>Inscrit le</th><th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {schools.map(sc => (
                        <tr key={sc.id} className="hover">
                          <td>
                            <p className="font-semibold text-sm">{sc.school_name ?? '—'}</p>
                            <p className="text-xs text-base-content/50">{sc.name}</p>
                          </td>
                          <td className="text-sm text-base-content/60">{sc.email}</td>
                          <td className="text-center">
                            <p className="font-semibold text-sm">{sc.student_count}</p>
                            <p className="text-xs text-base-content/40">{sc.teacher_count} profs</p>
                          </td>
                          <td><span className="badge badge-sm badge-outline">{sc.plan}</span></td>
                          <td>
                            <StatusBadge status={sc.sub_status} />
                            {sc.trial_ends_at && sc.sub_status === 'trial' && (
                              <p className="text-xs text-warning mt-0.5">Expire {sc.trial_ends_at}</p>
                            )}
                          </td>
                          <td className="text-xs text-base-content/50">{sc.created_at}</td>
                          <td>
                            <div className="dropdown dropdown-end">
                              <button className="btn btn-ghost btn-xs">
                                <EllipsisVerticalIcon className="h-4 w-4" />
                              </button>
                              <ul className="dropdown-content menu bg-base-100 border border-base-200 shadow-lg rounded-xl z-50 w-40 p-1">
                                {sc.sub_status !== 'suspended' ? (
                                  <li>
                                    <button onClick={() => setSuspendModal(sc)} className="text-sm text-error">
                                      <NoSymbolIcon className="h-4 w-4" /> Suspendre
                                    </button>
                                  </li>
                                ) : (
                                  <li>
                                    <button onClick={() => handleReactivate(sc)} className="text-sm text-success">
                                      <ArrowPathIcon className="h-4 w-4" /> Réactiver
                                    </button>
                                  </li>
                                )}
                              </ul>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* Pagination */}
          {meta?.last_page > 1 && (
            <div className="flex justify-center gap-2">
              <button onClick={() => setPage(p => Math.max(1, p-1))}
                disabled={page === 1} className="btn btn-sm btn-outline">←</button>
              <span className="btn btn-sm btn-ghost no-animation">{page}/{meta.last_page}</span>
              <button onClick={() => setPage(p => Math.min(meta.last_page, p+1))}
                disabled={page === meta.last_page} className="btn btn-sm btn-outline">→</button>
            </div>
          )}
        </div>
      )}

      {/* ── TAB REVENUE ───────────────────────────────────────────────────── */}
      {tab === 'revenue' && <RevenueTab />}

      {/* Suspend Modal */}
      {suspendModal && (
        <div className="modal modal-open">
          <div className="modal-box mx-4">
            <h3 className="font-bold text-lg text-error flex items-center gap-2">
              <ExclamationTriangleIcon className="h-5 w-5" />
              Suspendre {suspendModal.school_name}
            </h3>
            <p className="text-sm text-base-content/60 mt-2 mb-4">
              L'école perdra accès immédiatement.
            </p>
            <textarea className="textarea textarea-bordered w-full"
              placeholder="Raison (optionnel)" value={suspendReason}
              onChange={e => setSuspendReason(e.target.value)} rows={3} />
            <div className="modal-action">
              <button onClick={() => setSuspendModal(null)} className="btn btn-ghost btn-sm">Annuler</button>
              <button onClick={handleSuspend} className="btn btn-error btn-sm">Suspendre</button>
            </div>
          </div>
          <div className="modal-backdrop" onClick={() => setSuspendModal(null)} />
        </div>
      )}
    </div>
  );
}

function RevenueTab() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosClient.get('/superadmin/revenue')
      .then(({ data }) => setData(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-12"><span className="loading loading-spinner loading-md text-primary" /></div>;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-4">
        <div className="card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-4 lg:p-5 text-center">
            <p className="text-2xl lg:text-3xl font-extrabold text-success">
              {(data?.mrr ?? 0).toLocaleString()} Ar
            </p>
            <p className="text-xs lg:text-sm text-base-content/60 font-semibold">MRR — Revenu mensuel</p>
          </div>
        </div>
        <div className="card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-4 lg:p-5 text-center">
            <p className="text-2xl lg:text-3xl font-extrabold text-primary">
              {(data?.arr ?? 0).toLocaleString()} Ar
            </p>
            <p className="text-xs lg:text-sm text-base-content/60 font-semibold">ARR — Revenu annuel</p>
          </div>
        </div>
      </div>
      <div className="card bg-base-100 border border-base-200 shadow-sm">
        <div className="card-body p-4 lg:p-5">
          <h2 className="font-extrabold mb-4 text-sm lg:text-base">Revenus par plan</h2>
          <div className="space-y-3">
            {data?.by_plan?.map(p => (
              <div key={p.slug} className="flex items-center gap-2 lg:gap-4">
                <div className="w-20 lg:w-28 text-xs lg:text-sm font-semibold truncate">{p.name}</div>
                <div className="flex-1 bg-base-200 rounded-full h-2.5">
                  <div className="bg-primary h-2.5 rounded-full"
                    style={{ width: `${data.mrr > 0 ? (p.revenue / data.mrr) * 100 : 0}%` }} />
                </div>
                <div className="text-right text-xs lg:text-sm shrink-0">
                  <span className="font-bold">{p.active_count}</span>
                  <span className="text-base-content/50 hidden sm:inline"> écoles</span>
                </div>
                <div className="text-right text-xs lg:text-sm font-bold text-success shrink-0 w-24 lg:w-36">
                  {p.revenue > 0 ? `${p.revenue.toLocaleString()} Ar` : 'Gratuit'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
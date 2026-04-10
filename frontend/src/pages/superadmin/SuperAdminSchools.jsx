// ── src/pages/superadmin/SuperAdminSchools.jsx ────────────────────────────────

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MagnifyingGlassIcon, EllipsisVerticalIcon, NoSymbolIcon,
  ArrowPathIcon, ExclamationTriangleIcon, BuildingLibraryIcon,
  AcademicCapIcon, UserIcon, CurrencyDollarIcon, EyeIcon,
} from '@heroicons/react/24/outline';
import axiosClient from '../../services/axios';
import toast from 'react-hot-toast';

// ── Status Badge ──────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    active:    { label: 'Actif',      cls: 'badge-success' },
    trial:     { label: 'Essai',      cls: 'badge-warning' },
    suspended: { label: 'Suspendu',   cls: 'badge-error'   },
    cancelled: { label: 'Annulé',     cls: 'badge-ghost'   },
    none:      { label: 'Sans plan',  cls: 'badge-ghost'   },
  };
  const { label, cls } = map[status] ?? { label: status, cls: 'badge-ghost' };
  return <span className={`badge badge-sm ${cls}`}>{label}</span>;
}

// ── Plan Badge ────────────────────────────────────────────────────────────────
function PlanBadge({ plan }) {
  const map = {
    starter:       'badge-outline',
    etablissement: 'badge-primary',
    reseau:        'badge-secondary',
  };
  return <span className={`badge badge-sm ${map[plan] ?? 'badge-ghost'}`}>{plan ?? '—'}</span>;
}

// ── School Detail Modal ───────────────────────────────────────────────────────
function SchoolDetailModal({ schoolId, onClose }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [plans,   setPlans]   = useState([]);
  const [newPlan, setNewPlan] = useState('');
  const [saving,  setSaving]  = useState(false);

  useEffect(() => {
    Promise.all([
      axiosClient.get(`/superadmin/schools/${schoolId}`),
      axiosClient.get('/plans'),
    ]).then(([{ data: d }, { data: p }]) => {
      setDetail(d);
      setPlans(p);
      setNewPlan(d.plan?.slug ?? '');
    }).finally(() => setLoading(false));
  }, [schoolId]);

  const handleChangePlan = async () => {
    setSaving(true);
    try {
      await axiosClient.post(`/superadmin/schools/${schoolId}/plan`, { plan_slug: newPlan });
      toast.success('Plan mis à jour');
      setDetail(d => ({ ...d, plan: plans.find(p => p.slug === newPlan), sub_status: 'active' }));
    } catch { toast.error('Erreur'); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal modal-open">
      <div className="modal-box max-w-2xl">
        {loading ? (
          <div className="flex justify-center py-8">
            <span className="loading loading-spinner loading-md text-primary" />
          </div>
        ) : (
          <>
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <BuildingLibraryIcon className="h-5 w-5 text-primary" />
              {detail?.school_name ?? detail?.name}
            </h3>

            {/* Infos */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              {[
                ['Admin',       detail?.name],
                ['Email',       detail?.email],
                ['Téléphone',   detail?.phone ?? '—'],
                ['Adresse',     detail?.address ?? '—'],
                ['Élèves',      detail?.student_count],
                ['Enseignants', detail?.teacher_count],
                ['Inscrit le',  detail?.created_at],
                ['Paiements',   `${(detail?.total_payments ?? 0).toLocaleString()} Ar`],
              ].map(([label, val]) => (
                <div key={label} className="bg-base-200/50 rounded-xl p-3">
                  <p className="text-xs text-base-content/50 mb-0.5">{label}</p>
                  <p className="font-semibold text-sm">{val}</p>
                </div>
              ))}
            </div>

            {/* Changer plan */}
            <div className="bg-base-200/50 rounded-xl p-4 mb-4">
              <p className="font-semibold text-sm mb-2">Changer le plan</p>
              <div className="flex gap-2">
                <select className="select select-bordered select-sm flex-1"
                  value={newPlan} onChange={e => setNewPlan(e.target.value)}>
                  {plans.map(p => (
                    <option key={p.slug} value={p.slug}>{p.name}</option>
                  ))}
                </select>
                <button onClick={handleChangePlan} disabled={saving}
                  className="btn btn-sm btn-primary">
                  {saving ? <span className="loading loading-spinner loading-xs" /> : 'Appliquer'}
                </button>
              </div>
            </div>

            <div className="modal-action">
              <button onClick={onClose} className="btn btn-ghost">Fermer</button>
            </div>
          </>
        )}
      </div>
      <div className="modal-backdrop" onClick={onClose} />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
export default function SuperAdminSchools() {
  const [schools,       setSchools]       = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [search,        setSearch]        = useState('');
  const [filter,        setFilter]        = useState('all');
  const [page,          setPage]          = useState(1);
  const [meta,          setMeta]          = useState(null);
  const [detailId,      setDetailId]      = useState(null);
  const [suspendModal,  setSuspendModal]  = useState(null);
  const [suspendReason, setSuspendReason] = useState('');
  const [suspending,    setSuspending]    = useState(false);

  const fetchSchools = () => {
    setLoading(true);
    const params = new URLSearchParams({ page });
    if (search)           params.set('search', search);
    if (filter !== 'all') params.set('status', filter);
    axiosClient.get(`/superadmin/schools?${params}`)
      .then(({ data }) => { setSchools(data.data); setMeta(data.meta ?? data); })
      .catch(() => toast.error('Erreur chargement'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchSchools(); }, [search, filter, page]);

  const handleSuspend = async () => {
    setSuspending(true);
    try {
      await axiosClient.post(`/superadmin/schools/${suspendModal.id}/suspend`, { reason: suspendReason });
      toast.success(`${suspendModal.school_name} suspendue`);
      setSuspendModal(null);
      setSuspendReason('');
      setSchools(s => s.map(sc => sc.id === suspendModal.id ? { ...sc, sub_status: 'suspended' } : sc));
    } catch { toast.error('Erreur suspension'); }
    finally { setSuspending(false); }
  };

  const handleReactivate = async (school) => {
    try {
      await axiosClient.post(`/superadmin/schools/${school.id}/reactivate`);
      toast.success(`${school.school_name} réactivée`);
      setSchools(s => s.map(sc => sc.id === school.id ? { ...sc, sub_status: 'active' } : sc));
    } catch { toast.error('Erreur réactivation'); }
  };

  // Stats rapides
  const stats = {
    total:     schools.length,
    active:    schools.filter(s => s.sub_status === 'active').length,
    trial:     schools.filter(s => s.sub_status === 'trial').length,
    suspended: schools.filter(s => s.sub_status === 'suspended').length,
  };

  return (
    <div className="p-4 lg:p-6 space-y-5">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div>
        <h1 className="text-2xl font-extrabold text-base-content flex items-center gap-2">
          <BuildingLibraryIcon className="h-6 w-6 text-primary" />
          Gestion des Écoles
        </h1>
        <p className="text-sm text-base-content/50">Toutes les écoles abonnées à la plateforme</p>
      </div>

      {/* ── Mini stats ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total',     value: meta?.total ?? '—', color: 'text-base-content' },
          { label: 'Actives',   value: stats.active,       color: 'text-success'      },
          { label: 'En essai',  value: stats.trial,        color: 'text-warning'      },
          { label: 'Suspendus', value: stats.suspended,    color: 'text-error'        },
        ].map(s => (
          <div key={s.label} className="card bg-base-100 border border-base-200 shadow-sm">
            <div className="card-body p-4 text-center">
              <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-base-content/50">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Filtres ─────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-3">
        <label className="input input-bordered flex items-center gap-2 flex-1 min-w-52">
          <MagnifyingGlassIcon className="h-4 w-4 text-base-content/40" />
          <input type="text" placeholder="Rechercher école, admin, email..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="grow text-sm" />
        </label>
        <div className="tabs tabs-boxed bg-base-200">
          {[
            { key: 'all',       label: 'Tous'      },
            { key: 'active',    label: 'Actifs'    },
            { key: 'trial',     label: 'Essai'     },
            { key: 'suspended', label: 'Suspendus' },
          ].map(f => (
            <button key={f.key}
              onClick={() => { setFilter(f.key); setPage(1); }}
              className={`tab tab-sm ${filter === f.key ? 'tab-active' : ''}`}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Table ───────────────────────────────────────────────────────── */}
      <div className="card bg-base-100 border border-base-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16">
            <span className="loading loading-spinner loading-lg text-primary" />
          </div>
        ) : schools.length === 0 ? (
          <div className="text-center py-16 text-base-content/40">
            <BuildingLibraryIcon className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>Aucune école trouvée</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead className="bg-base-200/50 text-xs text-base-content/50">
                <tr>
                  <th>École</th>
                  <th>Admin</th>
                  <th className="text-center">Élèves</th>
                  <th className="text-center">Profs</th>
                  <th>Plan</th>
                  <th>Statut</th>
                  <th>Essai expire</th>
                  <th>Inscrit le</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {schools.map(sc => (
                  <tr key={sc.id} className="hover">
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                          {(sc.school_name ?? sc.name)?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-sm">{sc.school_name ?? '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <p className="text-sm">{sc.name}</p>
                      <p className="text-xs text-base-content/40">{sc.email}</p>
                    </td>
                    <td className="text-center">
                      <span className="font-semibold text-sm">{sc.student_count}</span>
                    </td>
                    <td className="text-center">
                      <span className="text-sm text-base-content/60">{sc.teacher_count}</span>
                    </td>
                    <td><PlanBadge plan={sc.plan_slug} /></td>
                    <td><StatusBadge status={sc.sub_status} /></td>
                    <td className="text-xs text-base-content/50">
                      {sc.sub_status === 'trial' && sc.trial_ends_at
                        ? <span className="text-warning font-semibold">{sc.trial_ends_at}</span>
                        : '—'}
                    </td>
                    <td className="text-xs text-base-content/50">{sc.created_at}</td>
                    <td>
                      <div className="dropdown dropdown-end ">
                        <button className="btn btn-ghost btn-xs btn-square">
                          <EllipsisVerticalIcon className="h-4 w-4" />
                        </button>
                        <ul className="dropdown-content menu bg-base-100 border border-base-200 shadow-xl rounded-xl z-50 w-44 p-1">
                          <li>
                            <button onClick={() => setDetailId(sc.id)} className="text-sm">
                              <EyeIcon className="h-4 w-4" /> Détails
                            </button>
                          </li>
                          {sc.sub_status !== 'suspended' ? (
                            <li>
                              <button onClick={() => setSuspendModal(sc)}
                                className="text-sm text-error">
                                <NoSymbolIcon className="h-4 w-4" /> Suspendre
                              </button>
                            </li>
                          ) : (
                            <li>
                              <button onClick={() => handleReactivate(sc)}
                                className="text-sm text-success">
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
        )}
      </div>

      {/* ── Pagination ──────────────────────────────────────────────────── */}
      {meta?.last_page > 1 && (
        <div className="flex justify-center items-center gap-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1} className="btn btn-sm btn-outline">←</button>
          {Array.from({ length: meta.last_page }, (_, i) => i + 1)
            .filter(p => p === 1 || p === meta.last_page || Math.abs(p - page) <= 1)
            .reduce((acc, p, i, arr) => {
              if (i > 0 && arr[i-1] !== p - 1) acc.push('...');
              acc.push(p);
              return acc;
            }, [])
            .map((p, i) => p === '...'
              ? <span key={`dots-${i}`} className="px-2 text-base-content/40">…</span>
              : <button key={p} onClick={() => setPage(p)}
                  className={`btn btn-sm ${page === p ? 'btn-primary' : 'btn-outline'}`}>{p}</button>
            )
          }
          <button onClick={() => setPage(p => Math.min(meta.last_page, p + 1))}
            disabled={page === meta.last_page} className="btn btn-sm btn-outline">→</button>
        </div>
      )}

      {/* ── Detail Modal ────────────────────────────────────────────────── */}
      {detailId && (
        <SchoolDetailModal schoolId={detailId} onClose={() => setDetailId(null)} />
      )}

      {/* ── Suspend Modal ───────────────────────────────────────────────── */}
      {suspendModal && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg text-error flex items-center gap-2">
              <ExclamationTriangleIcon className="h-5 w-5" />
              Suspendre {suspendModal.school_name}
            </h3>
            <p className="text-sm text-base-content/60 my-3">
              L'école perdra accès à la plateforme immédiatement.
              Cette action est réversible.
            </p>
            <textarea className="textarea textarea-bordered w-full"
              placeholder="Raison de la suspension (optionnel)"
              value={suspendReason}
              onChange={e => setSuspendReason(e.target.value)}
              rows={3} />
            <div className="modal-action">
              <button onClick={() => setSuspendModal(null)} className="btn btn-ghost">Annuler</button>
              <button onClick={handleSuspend} disabled={suspending} className="btn btn-error gap-2">
                {suspending && <span className="loading loading-spinner loading-xs" />}
                Suspendre
              </button>
            </div>
          </div>
          <div className="modal-backdrop" onClick={() => setSuspendModal(null)} />
        </div>
      )}
    </div>
  );
}
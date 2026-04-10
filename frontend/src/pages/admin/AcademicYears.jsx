import { useState, useEffect } from 'react';
import axiosClient from '../../services/axios';
import { toast } from 'react-hot-toast';
import {
  CalendarIcon, CheckCircleIcon, XCircleIcon,
  DocumentDuplicateIcon, AcademicCapIcon, PlusIcon,
  XMarkIcon, ExclamationCircleIcon,
} from '@heroicons/react/24/outline';
import PageTitle from '../../components/PageTitle';

// ── Skeleton primitive ────────────────────────────────────────────────────────
function Sk({ className = '', style = {} }) {
  return (
    <div
      className={`animate-pulse bg-base-200 rounded-xl ${className}`}
      style={style}
    />
  );
}

// ── Skeleton liste années ─────────────────────────────────────────────────────
function AcademicYearsSkeleton() {
  return (
    <div className="px-12 py-8 space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Sk className="h-8 w-56" />
          <Sk className="h-4 w-72" />
        </div>
        <Sk className="h-10 w-36 rounded-lg" />
      </div>

      {/* Workflow guide */}
      <div className="card bg-base-100 border border-base-200 shadow-sm">
        <div className="card-body py-3 px-5">
          <div className="flex items-center gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-2 shrink-0">
                <Sk className="h-7 w-28 rounded-lg" style={{ animationDelay: `${i * 80}ms` }} />
                {i < 4 && <Sk className="h-4 w-4 rounded" style={{ animationDelay: `${i * 80 + 40}ms` }} />}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cards années */}
      <div className="grid gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="card bg-base-100 border-2 border-base-200 shadow"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="card-body p-5">
              <div className="flex items-start justify-between gap-4">

                {/* Left: info */}
                <div className="flex-1 space-y-3">
                  {/* Titre + badge */}
                  <div className="flex items-center gap-2">
                    <Sk className="h-7 w-32" />
                    {i === 0 && <Sk className="h-6 w-16 rounded-full" />}
                  </div>

                  {/* Date */}
                  <Sk className="h-4 w-64" />

                  {/* Stats */}
                  <div className="flex gap-3">
                    {Array.from({ length: 3 }).map((_, j) => (
                      <Sk
                        key={j}
                        className="h-14 w-[70px] rounded-xl"
                        style={{ animationDelay: `${j * 60}ms` }}
                      />
                    ))}
                  </div>
                </div>

                {/* Right: actions */}
                <div className="flex flex-col gap-2 shrink-0">
                  <Sk className="h-8 w-24 rounded-lg" />
                  {i === 0 && <Sk className="h-8 w-24 rounded-lg" />}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Modal Ajout Année ──────────────────────────────────────────────────────────
function AddYearModal({ onClose, onCreated }) {
  const [form, setForm]       = useState({ name: '', start_date: '', end_date: '' });
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);

  const handleStartDate = (val) => {
    setForm(prev => {
      const startYear = val ? new Date(val).getFullYear() : '';
      const autoName  = startYear ? `${startYear}-${startYear + 1}` : prev.name;
      const autoEnd   = startYear ? `${startYear + 1}-06-30` : prev.end_date;
      return { ...prev, start_date: val, name: autoName, end_date: autoEnd };
    });
    if (errors.start_date) setErrors(p => ({ ...p, start_date: null }));
  };

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(p => ({ ...p, [e.target.name]: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    try {
      const { data } = await axiosClient.post('/academic-years', form);
      toast.success(`Année ${data.year.name} créée avec succès !`);
      onCreated();
      onClose();
    } catch (err) {
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      } else {
        toast.error(err.response?.data?.message || 'Erreur lors de la création');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-base-100 rounded-2xl shadow-2xl border border-base-200 overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-base-200 bg-primary/5">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-primary/10 rounded-xl">
              <CalendarIcon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="font-bold text-base">Nouvelle année scolaire</h2>
              <p className="text-xs text-base-content/40">Remplissez les informations ci-dessous</p>
            </div>
          </div>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-square">
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">

          {/* Nom */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text font-semibold text-sm">
                Nom de l'année <span className="text-error">*</span>
              </span>
              <span className="label-text-alt text-base-content/40">Ex: 2026-2027</span>
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="2026-2027"
              className={`input input-bordered focus:input-primary w-full ${errors.name ? 'input-error' : ''}`}
            />
            {errors.name && (
              <label className="label py-0.5">
                <span className="label-text-alt text-error flex items-center gap-1">
                  <ExclamationCircleIcon className="h-3 w-3" />
                  {errors.name[0]}
                </span>
              </label>
            )}
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">
                  Date début <span className="text-error">*</span>
                </span>
              </label>
              <input
                type="date"
                name="start_date"
                value={form.start_date}
                onChange={e => handleStartDate(e.target.value)}
                className={`input input-bordered focus:input-primary w-full ${errors.start_date ? 'input-error' : ''}`}
              />
              {errors.start_date && (
                <label className="label py-0.5">
                  <span className="label-text-alt text-error flex items-center gap-1">
                    <ExclamationCircleIcon className="h-3 w-3" />
                    {errors.start_date[0]}
                  </span>
                </label>
              )}
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">
                  Date fin <span className="text-error">*</span>
                </span>
              </label>
              <input
                type="date"
                name="end_date"
                value={form.end_date}
                onChange={handleChange}
                className={`input input-bordered focus:input-primary w-full ${errors.end_date ? 'input-error' : ''}`}
              />
              {errors.end_date && (
                <label className="label py-0.5">
                  <span className="label-text-alt text-error flex items-center gap-1">
                    <ExclamationCircleIcon className="h-3 w-3" />
                    {errors.end_date[0]}
                  </span>
                </label>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="bg-info/10 border border-info/20 rounded-xl p-3 text-xs text-info">
            <p className="font-semibold mb-1">💡 Processus recommandé :</p>
            <ol className="space-y-0.5 list-decimal list-inside text-info/80">
              <li>Créer la nouvelle année</li>
              <li>Clôturer l'année courante</li>
              <li>Activer la nouvelle année</li>
              <li>Copier les classes → nouvelle année</li>
              <li>Promouvoir les élèves</li>
            </ol>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn btn-ghost flex-1" disabled={loading}>
              Annuler
            </button>
            <button
              type="submit"
              className={`btn btn-primary flex-1 gap-2 ${loading ? 'loading' : ''}`}
              disabled={loading || !form.name || !form.start_date || !form.end_date}
            >
              {!loading && <PlusIcon className="h-4 w-4" />}
              {loading ? 'Création...' : "Créer l'année"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Modal résultat promotion ───────────────────────────────────────────────────
function PromoteResultModal({ result, onClose }) {
  if (!result) return null;
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-base-100 rounded-2xl shadow-2xl border border-base-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-base-200 flex items-center justify-between">
          <h2 className="font-bold flex items-center gap-2">
            <AcademicCapIcon className="h-5 w-5 text-accent" />
            Résultat de la promotion
          </h2>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-square">
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-sm text-base-content/60">
            {result.from_year} → <span className="font-bold text-primary">{result.to_year}</span>
          </p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Promus',      value: result.promoted,     color: 'text-success bg-success/10' },
              { label: 'Diplômés',    value: result.graduated,    color: 'text-info bg-info/10'       },
              { label: 'Non placés',  value: result.not_promoted, color: 'text-warning bg-warning/10' },
            ].map(({ label, value, color }) => (
              <div key={label} className={`rounded-xl p-3 text-center ${color}`}>
                <p className="text-2xl font-extrabold">{value}</p>
                <p className="text-xs font-semibold mt-1">{label}</p>
              </div>
            ))}
          </div>

          {result.details?.length > 0 && (
            <div className="max-h-48 overflow-y-auto space-y-1 border border-base-200 rounded-xl p-3">
              {result.details.map((d, i) => (
                <div key={i} className="flex items-center justify-between text-xs py-1 border-b border-base-200/50 last:border-0">
                  <span className="font-semibold">{d.name}</span>
                  <div className="flex items-center gap-2 text-right">
                    <span className="text-base-content/40">{d.from}</span>
                    {d.to && <span className="text-success font-semibold">→ {d.to}</span>}
                    <span className={`badge badge-xs ${
                      d.status.includes('Promu')   ? 'badge-success' :
                      d.status.includes('Diplômé') ? 'badge-info'    : 'badge-warning'
                    }`}>
                      {d.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <button onClick={onClose} className="btn btn-primary w-full">Fermer</button>
        </div>
      </div>
    </div>
  );
}

// ── Page principale ────────────────────────────────────────────────────────────
export default function AcademicYears() {
  const [years,         setYears]         = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [showAddModal,  setShowAddModal]  = useState(false);
  const [promoteResult, setPromoteResult] = useState(null);

  useEffect(() => { fetchYears(); }, []);

  const fetchYears = () => {
    setLoading(true);
    axiosClient.get('/academic-years')
      .then(({ data }) => setYears(data))
      .catch(() => toast.error('Erreur de chargement'))
      .finally(() => setLoading(false));
  };

  const handleActivate = (id) => {
    if (!confirm('Activer cette année scolaire ?')) return;
    setActionLoading(`activate-${id}`);
    axiosClient.post(`/academic-years/${id}/activate`)
      .then(() => { toast.success('Année activée'); fetchYears(); })
      .catch(err => toast.error(err.response?.data?.error || 'Erreur'))
      .finally(() => setActionLoading(null));
  };

  const handleClose = (id) => {
    if (!confirm('Clôturer cette année ? Cette action est irréversible.')) return;
    setActionLoading(`close-${id}`);
    axiosClient.post(`/academic-years/${id}/close`)
      .then(() => { toast.success('Année clôturée'); fetchYears(); })
      .catch(err => toast.error(err.response?.data?.error || 'Erreur'))
      .finally(() => setActionLoading(null));
  };

  const handleCopyClasses = (id) => {
    if (!confirm("Copier les classes vers l'année active ?")) return;
    setActionLoading(`copy-${id}`);
    axiosClient.post(`/academic-years/${id}/copy-classes`)
      .then(({ data }) => { toast.success(data.message); fetchYears(); })
      .catch(err => toast.error(err.response?.data?.error || 'Erreur'))
      .finally(() => setActionLoading(null));
  };

  const handlePromote = (id) => {
    if (!confirm('Promouvoir tous les élèves de cette année ?')) return;
    setActionLoading(`promote-${id}`);
    axiosClient.post(`/academic-years/${id}/promote`)
      .then(({ data }) => { setPromoteResult(data); fetchYears(); })
      .catch(err => toast.error(err.response?.data?.error || 'Erreur promotion'))
      .finally(() => setActionLoading(null));
  };

  // ── Skeleton ─────────────────────────────────────────────────────────────────
  if (loading) return <AcademicYearsSkeleton />;

  return (
    <div className="px-12 py-8 space-y-5">
      <PageTitle title="Années Scolaires" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <CalendarIcon className="h-6 w-6 text-primary" />
            Années Scolaires
          </h1>
          <p className="text-base-content/50 text-sm mt-0.5">
            Gérer les années académiques et la promotion des élèves
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn btn-primary gap-2"
        >
          <PlusIcon className="h-4 w-4" />
          Nouvelle année
        </button>
      </div>

      {/* Workflow guide */}
      <div className="card bg-base-100 border border-base-200 shadow-sm">
        <div className="card-body py-3 px-5">
          <div className="flex items-center gap-2 overflow-x-auto">
            {[
              { step: '1', label: 'Créer année',        color: 'bg-primary/10 text-primary border-primary/20'     },
              { step: '→', label: '',                   color: 'bg-transparent border-transparent text-base-content/30' },
              { step: '2', label: 'Clôturer actuelle',  color: 'bg-error/10 text-error border-error/20'           },
              { step: '→', label: '',                   color: 'bg-transparent border-transparent text-base-content/30' },
              { step: '3', label: 'Activer nouvelle',   color: 'bg-success/10 text-success border-success/20'     },
              { step: '→', label: '',                   color: 'bg-transparent border-transparent text-base-content/30' },
              { step: '4', label: 'Copier classes',     color: 'bg-secondary/10 text-secondary border-secondary/20' },
              { step: '→', label: '',                   color: 'bg-transparent border-transparent text-base-content/30' },
              { step: '5', label: 'Promouvoir élèves',  color: 'bg-accent/10 text-accent border-accent/20'        },
            ].map(({ step, label, color }, i) => (
              label
                ? <div key={i} className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold ${color}`}>
                    <span className="font-bold">{step}</span> {label}
                  </div>
                : <span key={i} className="text-base-content/30 text-lg shrink-0">{step}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Liste années */}
      {years.length === 0 ? (
        <div className="card bg-base-100 border border-base-200 shadow">
          <div className="card-body flex flex-col items-center py-16 text-base-content/30">
            <CalendarIcon className="h-12 w-12 mb-3 opacity-40" />
            <p className="font-semibold">Aucune année scolaire</p>
            <button onClick={() => setShowAddModal(true)} className="btn btn-primary btn-sm mt-4 gap-1">
              <PlusIcon className="h-4 w-4" /> Créer la première année
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {years.map(year => (
            <div key={year.id} className={`card bg-base-100 shadow border-2 transition-all ${
              year.is_active ? 'border-primary shadow-primary/10' : 'border-base-200'
            }`}>
              <div className="card-body p-5">
                <div className="flex items-start justify-between gap-4">

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-xl font-extrabold">{year.name}</h2>
                      {year.is_active && (
                        <span className="badge badge-primary gap-1 py-2.5">
                          <CheckCircleIcon className="h-3 w-3" /> Active
                        </span>
                      )}
                      {year.is_closed && (
                        <span className="badge badge-ghost gap-1 py-2.5">
                          <XCircleIcon className="h-3 w-3" /> Clôturée
                        </span>
                      )}
                      {!year.is_active && !year.is_closed && (
                        <span className="badge badge-warning badge-outline gap-1 py-2.5">
                          En attente
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-base-content/50 mt-1">
                      📅 {new Date(year.start_date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                      {' → '}
                      {new Date(year.end_date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>

                    <div className="flex gap-3 mt-3 flex-wrap">
                      {[
                        { label: 'Élèves',  value: year.students_count || 0, color: 'bg-primary/10 text-primary'    },
                        { label: 'Classes', value: year.classes_count  || 0, color: 'bg-secondary/10 text-secondary' },
                        { label: 'Notes',   value: year.grades_count   || 0, color: 'bg-accent/10 text-accent'      },
                      ].map(({ label, value, color }) => (
                        <div key={label} className={`px-3 py-2 rounded-xl text-center min-w-[70px] ${color}`}>
                          <p className="text-lg font-extrabold leading-none">{value}</p>
                          <p className="text-xs font-medium mt-0.5 opacity-70">{label}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 shrink-0">
                    {!year.is_active && !year.is_closed && (
                      <button
                        onClick={() => handleActivate(year.id)}
                        disabled={!!actionLoading}
                        className="btn btn-primary btn-sm gap-1"
                      >
                        {actionLoading === `activate-${year.id}`
                          ? <span className="loading loading-spinner loading-xs" />
                          : <CheckCircleIcon className="h-4 w-4" />}
                        Activer
                      </button>
                    )}

                    {year.is_active && !year.is_closed && (
                      <button
                        onClick={() => handleClose(year.id)}
                        disabled={!!actionLoading}
                        className="btn btn-error btn-sm gap-1"
                      >
                        {actionLoading === `close-${year.id}`
                          ? <span className="loading loading-spinner loading-xs" />
                          : <XCircleIcon className="h-4 w-4" />}
                        Clôturer
                      </button>
                    )}

                    {year.is_closed && (
                      <>
                        <button
                          onClick={() => handleCopyClasses(year.id)}
                          disabled={!!actionLoading}
                          className="btn btn-secondary btn-sm gap-1"
                        >
                          {actionLoading === `copy-${year.id}`
                            ? <span className="loading loading-spinner loading-xs" />
                            : <DocumentDuplicateIcon className="h-4 w-4" />}
                          Copier classes
                        </button>

                        <button
                          onClick={() => handlePromote(year.id)}
                          disabled={!!actionLoading}
                          className="btn btn-accent btn-sm gap-1"
                        >
                          {actionLoading === `promote-${year.id}`
                            ? <span className="loading loading-spinner loading-xs" />
                            : <AcademicCapIcon className="h-4 w-4" />}
                          Promouvoir élèves
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Ajout */}
      {showAddModal && (
        <AddYearModal
          onClose={() => setShowAddModal(false)}
          onCreated={fetchYears}
        />
      )}

      {/* Modal résultat promotion */}
      {promoteResult && (
        <PromoteResultModal
          result={promoteResult}
          onClose={() => setPromoteResult(null)}
        />
      )}
    </div>
  );
}
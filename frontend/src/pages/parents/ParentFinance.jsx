import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  BanknotesIcon, CheckCircleIcon, ClockIcon,
  ExclamationCircleIcon, ChevronDownIcon, ChevronUpIcon,
} from '@heroicons/react/24/outline';
import { useSettings } from '../../contexts/SettingsContext';
import axiosClient from '../../services/axios';
import { useStateContext } from '../../contexts/ContextProvider';

const FORMAT_AR = (n) =>
  n != null ? Number(n).toLocaleString('fr-FR') + ' Ar' : '—';

const METHOD_LABEL = {
  cash: 'Espèces', momo: 'Mobile Money',
  bank: 'Virement', cheque: 'Chèque', autre: 'Autre',
};

const STATUS_CFG = {
  paid: { label: 'Payé', cls: 'badge-success', icon: CheckCircleIcon },
  partial: { label: 'Partiel', cls: 'badge-warning', icon: ClockIcon },
  pending: { label: 'En attente', cls: 'badge-ghost', icon: ClockIcon },
  overdue: { label: 'En retard', cls: 'badge-error', icon: ExclamationCircleIcon },
  cancelled: { label: 'Annulé', cls: 'badge-neutral', icon: ExclamationCircleIcon },
};

function ProgressBar({ pct, color = 'bg-success' }) {
  return (
    <div className="w-full h-3 bg-base-200 rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-700 ${color}`}
        style={{ width: `${Math.min(100, pct)}%` }} />
    </div>
  );
}

function StatCard({ label, value, colorClass, icon: Icon }) {
  return (
    <div className="card bg-base-100 border border-base-200 shadow-sm">
      <div className="card-body p-4 gap-2">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorClass}`}>
          <Icon className="h-5 w-5" />
        </div>
        <p className="text-2xl font-extrabold leading-tight mt-1">{value}</p>
        <p className="text-xs text-base-content/40 font-medium">{label}</p>
      </div>
    </div>
  );
}

function InstallmentRow({ inst }) {
  const [open, setOpen] = useState(false);
  const cfg = STATUS_CFG[inst.status] ?? STATUS_CFG.pending;
  const Icon = cfg.icon;

  const TYPE_OPTS = [
    { value: 'scolarite', label: 'Frais de scolarité' },
    { value: 'mensuel', label: 'Écolage mensuel' },
    { value: 'inscription', label: "Frais d'inscription" },
    { value: 'cantine', label: 'Cantine' },
    { value: 'transport', label: 'Transport' },
    { value: 'tenue', label: 'Tenue scolaire' },
    { value: 'autre', label: 'Autre' },
  ];
  
  const TYPE_BADGE = {
    scolarite: 'badge-primary',
    mensuel: 'badge-success',
    inscription: 'badge-secondary',
    cantine: 'badge-accent',
    transport: 'badge-info',
    tenue: 'badge-warning',
    autre: 'badge-ghost',
  };

  return (
    <div className="border border-base-200 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-base-200/40 transition-colors text-left"
      >
        <Icon className={`h-4 w-4 shrink-0 ${inst.status === 'paid' ? 'text-success' :
            inst.status === 'overdue' ? 'text-error' :
              inst.status === 'partial' ? 'text-warning' : 'text-base-content/30'
          }`} />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm">{inst.label}</p>
          {inst.due_date && (
            <p className="text-xs text-base-content/40">Échéance: {inst.due_date}</p>
          )}
        </div>
        <div className="text-right shrink-0">
          <p className="font-extrabold text-sm">{FORMAT_AR(inst.amount_paid)}</p>
          <p className="text-xs text-base-content/40">/ {FORMAT_AR(inst.amount)}</p>
        </div>
        <span className={`badge ${cfg.cls} badge-sm font-semibold shrink-0`}>{cfg.label}</span>
        {open
          ? <ChevronUpIcon className="h-4 w-4 text-base-content/30 shrink-0" />
          : <ChevronDownIcon className="h-4 w-4 text-base-content/30 shrink-0" />
        }
      </button>

      {inst.status !== 'paid' && inst.amount > 0 && (
        <div className="px-4 pb-2">
          <ProgressBar
            pct={(inst.amount_paid / inst.amount) * 100}
            color={inst.status === 'overdue' ? 'bg-error' : 'bg-warning'}
          />
        </div>
      )}

      {open && (
        <div className="border-t border-base-200">
          {!inst.payments?.length ? (
            <p className="px-4 py-3 text-sm text-base-content/30">Aucun paiement enregistré</p>
          ) : inst.payments.map(p => (
            <div key={p.id} className="flex items-center gap-3 px-4 py-2.5 border-b border-base-100 last:border-0">
              <div className="w-8 h-8 rounded-lg bg-success/10 flex items-center justify-center shrink-0">
                <CheckCircleIcon className="h-4 w-4 text-success" />
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold">{FORMAT_AR(p.amount)}</p>
                <p className="text-xs text-base-content/40">
                  {METHOD_LABEL[p.method] ?? p.method}
                  {p.transaction_id && ` · Réf: ${p.transaction_id}`}
                </p>
              </div>
              <div>
                {p.installment?.fee?.type ? (
                  <span className={`badge ${TYPE_BADGE[p.installment.fee.type] ?? 'badge-ghost'} badge-sm font-semibold`}>
                    {TYPE_OPTS.find(t => t.value === p.installment.fee.type)?.label ?? p.installment.fee.type}
                  </span>
                ) : (
                  <span className="text-xs text-base-content/30">—</span>
                )}
              </div>


              <div className="text-right shrink-0">
                <p className="text-xs font-mono text-base-content/50">{p.reference}</p>
                <p className="text-xs text-base-content/30">{p.paid_at}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ParentFinance() {
  // ✅ Fix: currentUser fa tsy user
  const { currentUser } = useStateContext();
  const { settings } = useSettings();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [studentId, setStudentId] = useState(null);
  const [children, setChildren] = useState([]);
  
  const [activeYear, setActiveYear] = useState(null);
  
  useEffect(() => {
    // Fetch année active mivantana
    axiosClient.get('/academic-years/current/active')
      .then(({ data }) => setActiveYear(data))
      .catch(() => {
        // Fallback: makany avy amin'ny liste
        axiosClient.get('/academic-years')
          .then(({ data }) => {
            const years = data.data ?? data;
            const active = years.find(y => y.is_active) ?? years[0];
            setActiveYear(active);
          })
          .catch(() => {});
      });
  }, []);

  // ── Détermine le studentId selon le rôle ─────────────────────────────────
  useEffect(() => {
    if (!currentUser) return;

    if (currentUser.role === 'parent') {
      // Parent → cherche ses enfants
      // axiosClient.get('/students?parent=me')
      axiosClient.get('/parent/children')
        .then(({ data: res }) => {
          const list = res.data ?? res;
          setChildren(list);
          if (list.length > 0) setStudentId(list[0].id);
          else setLoading(false); // parent sans enfants
        })
        .catch(() => {
          // Fallback si route non implémentée
          setLoading(false);
          toast.error('Impossible de charger les enfants');
        });
    } else {
      // Student connecté directement
      setStudentId(currentUser.id);
    }
  }, [currentUser]);

  // ── Charge les données financières quand studentId est connu ─────────────
  useEffect(() => {
    if (!studentId) return;

    setLoading(true);
    axiosClient.get(`/payments/student/${studentId}`)
      .then(({ data: res }) => setData(res))
      .catch(err => {
        console.error('ParentFinance error:', err);
        toast.error('Erreur chargement écolage');
        setData(null);
      })
      .finally(() => setLoading(false));
  }, [studentId]);

  const summary = data?.summary;
  const progressColor =
    summary?.progress_pct >= 100 ? 'bg-success' :
      summary?.progress_pct >= 50 ? 'bg-warning' : 'bg-error';

  return (
    <div className="px-10 py-8 space-y-5">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <BanknotesIcon className="h-6 w-6 text-primary" />
            Écolage & Paiements
          </h1>
          <p className="text-sm text-base-content/40 mt-0.5">
            Année scolaire {activeYear?.name ?? '—'}
          </p>
        </div>

        {/* Sélecteur enfant */}
        {children.length > 1 && (
          <select
            className="select select-bordered select-sm w-48"
            value={studentId ?? ''}
            onChange={e => setStudentId(Number(e.target.value))}
          >
            {children.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        )}
      </div>

      {/* Loading */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>

        /* Aucune donnée */
      ) : !data ? (
        <div className="card bg-base-100 border border-base-200 shadow">
          <div className="card-body items-center py-16 text-base-content/30">
            <BanknotesIcon className="h-12 w-12 opacity-30" />
            <p className="font-semibold mt-3">Aucune donnée d'écolage disponible</p>
            <p className="text-sm mt-1">
              {currentUser?.role === 'parent'
                ? "Aucun enfant associé ou aucune échéance définie"
                : "Aucune échéance définie pour votre compte"}
            </p>
          </div>
        </div>

        /* Données disponibles */
      ) : (
        <>
          {/* Infos élève */}
          <div className="card bg-primary/5 border border-primary/15 shadow-sm">
            <div className="card-body p-4 flex-row items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center font-extrabold text-primary text-lg">
                {data.student?.name?.[0]?.toUpperCase() ?? '?'}
              </div>
              <div>
                <p className="font-extrabold">{data.student?.name}</p>
                <p className="text-xs text-base-content/40 font-mono">{data.student?.matricule}</p>
                <p className="text-xs text-base-content/40">{data.student?.class}</p>
              </div>
              {summary?.is_up_to_date && (
                <div className="ml-auto">
                  <span className="badge badge-success gap-1 font-bold">
                    <CheckCircleIcon className="h-3.5 w-3.5" /> À jour
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            <StatCard label="Total annuel" icon={BanknotesIcon}
              value={FORMAT_AR(summary?.total_due)}
              colorClass="bg-base-200 text-base-content" />
            <StatCard label="Total payé" icon={CheckCircleIcon}
              value={FORMAT_AR(summary?.total_paid)}
              colorClass="bg-success/10 text-success" />
            <StatCard label="Reste à payer" icon={ExclamationCircleIcon}
              value={FORMAT_AR(summary?.total_rest)}
              colorClass={summary?.total_rest > 0 ? 'bg-error/10 text-error' : 'bg-success/10 text-success'} />
          </div>

          {/* Progression */}
          <div className="card bg-base-100 border border-base-200 shadow-sm">
            <div className="card-body p-4 gap-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold">Progression des paiements</span>
                <span className={`text-sm font-extrabold ${summary?.progress_pct >= 100 ? 'text-success' :
                    summary?.progress_pct >= 50 ? 'text-warning' : 'text-error'
                  }`}>
                  {summary?.progress_pct ?? 0}%
                </span>
              </div>
              <ProgressBar pct={summary?.progress_pct ?? 0} color={progressColor} />
              <p className="text-xs text-base-content/30">
                {FORMAT_AR(summary?.total_paid)} payé sur {FORMAT_AR(summary?.total_due)}
              </p>
            </div>
          </div>

          {/* Échéancier */}
          <div className="space-y-2">
            <h2 className="font-bold text-sm text-base-content/60 uppercase tracking-wider px-1">
              Échéancier détaillé
            </h2>
            {data.schedule?.length === 0 ? (
              <div className="card bg-base-100 border border-base-200">
                <div className="card-body items-center py-10 text-base-content/30">
                  <p>Aucune échéance définie</p>
                </div>
              </div>
            ) : data.schedule?.map(inst => (
              <InstallmentRow key={inst.id} inst={inst} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
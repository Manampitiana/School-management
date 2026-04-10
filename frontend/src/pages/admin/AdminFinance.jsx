import { useState, useEffect, useCallback } from 'react';
import axiosClient from '../../services/axios';
import { useSettings } from '../../contexts/SettingsContext';
import toast from 'react-hot-toast';
import {
  BanknotesIcon, MagnifyingGlassIcon, CheckCircleIcon,
  ExclamationCircleIcon, UserGroupIcon, ArrowTrendingUpIcon,
  PlusCircleIcon, XMarkIcon,
} from '@heroicons/react/24/outline';

const FORMAT_AR = (n) =>
  n != null ? Number(n).toLocaleString('fr-FR') + ' Ar' : '—';

const METHOD_LABEL = {
  cash: '💵 Espèces', momo: '📱 Mobile Money',
  bank: '🏦 Virement', cheque: '📄 Chèque', autre: 'Autre',
};

const METHOD_BADGE = {
  cash: 'badge-neutral', momo: 'badge-info',
  bank: 'badge-primary', cheque: 'badge-secondary', autre: 'badge-ghost',
};

// ── Modal paiement ────────────────────────────────────────────────────────────
function PaymentModal({ studentId, studentName, installments, onClose, onSuccess }) {
  const [form, setForm] = useState({
    fee_installment_id: '',
    amount: '',
    method: 'cash',
    transaction_id: '',
    notes: '',
  });
  const [saving, setSaving] = useState(false);

  const selectedInst = installments?.find(i => i.id == form.fee_installment_id);
  const maxAmount    = selectedInst ? selectedInst.remain : '';

  const handleSubmit = async () => {
    if (!form.fee_installment_id || !form.amount) {
      return toast.error('Choisissez une échéance et entrez un montant');
    }
    setSaving(true);
    try {
      await axiosClient.post('/payments', {
        ...form,
        student_id: studentId,
        amount: parseFloat(form.amount),
      });
      toast.success('Paiement enregistré !');
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-base-100 rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between px-5 py-4 border-b border-base-200">
          <div>
            <h3 className="font-extrabold">Enregistrer un paiement</h3>
            <p className="text-sm text-base-content/40">{studentName}</p>
          </div>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-square">
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Échéance */}
          <div className="form-control">
            <label className="label"><span className="label-text font-semibold">Échéance</span></label>
            <select
              className="select select-bordered"
              value={form.fee_installment_id}
              onChange={e => {
                const inst = installments?.find(i => i.id == e.target.value);
                setForm(f => ({
                  ...f,
                  fee_installment_id: e.target.value,
                  amount: inst ? inst.remain : '',
                }));
              }}
            >
              <option value="">Choisir une échéance...</option>
              {installments?.filter(i => i.status !== 'paid').map(i => (
                <option key={i.id} value={i.id}>
                  {i.label} — Reste: {FORMAT_AR(i.remain)}
                </option>
              ))}
            </select>
          </div>

          {/* Montant */}
          <div className="form-control">
            <label className="label">
              <span className="label-text font-semibold">Montant (Ar)</span>
              {maxAmount && (
                <span className="label-text-alt text-base-content/40">
                  Max: {FORMAT_AR(maxAmount)}
                </span>
              )}
            </label>
            <input
              type="number" className="input input-bordered"
              placeholder="0" min="1" max={maxAmount || undefined}
              value={form.amount}
              onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
            />
          </div>

          {/* Méthode */}
          <div className="form-control">
            <label className="label"><span className="label-text font-semibold">Méthode</span></label>
            <div className="flex flex-wrap gap-2">
              {Object.entries(METHOD_LABEL).map(([k, v]) => (
                <button key={k}
                  onClick={() => setForm(f => ({ ...f, method: k }))}
                  className={`btn btn-sm ${form.method === k ? 'btn-primary' : 'btn-outline'}`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Transaction ID (MoMo/Bank) */}
          {['momo','bank'].includes(form.method) && (
            <div className="form-control">
              <label className="label"><span className="label-text font-semibold">Réf. transaction</span></label>
              <input
                type="text" className="input input-bordered input-sm"
                placeholder="Ex: TXN123456"
                value={form.transaction_id}
                onChange={e => setForm(f => ({ ...f, transaction_id: e.target.value }))}
              />
            </div>
          )}

          {/* Notes */}
          <div className="form-control">
            <label className="label"><span className="label-text font-semibold">Notes (optionnel)</span></label>
            <textarea
              className="textarea textarea-bordered textarea-sm" rows={2}
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
            />
          </div>
        </div>

        <div className="flex gap-2 px-5 pb-5">
          <button onClick={onClose} className="btn btn-ghost flex-1">Annuler</button>
          <button onClick={handleSubmit} disabled={saving} className="btn btn-success flex-1 gap-1">
            {saving
              ? <span className="loading loading-spinner loading-xs" />
              : <CheckCircleIcon className="h-4 w-4" />
            }
            {saving ? 'Enregistrement...' : 'Valider le paiement'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Page principale Admin Finance ─────────────────────────────────────────────
export default function AdminFinance() {
  const { settings } = useSettings();

  const [overview, setOverview] = useState(null);
  const [students, setStudents] = useState([]);
  const [search,   setSearch]   = useState('');
  const [loading,  setLoading]  = useState(true);
  const [modal,    setModal]    = useState(null);   // { studentId, studentName, installments }
   // Ampio state + fetch
   const [activeYear, setActiveYear] = useState(null);

   useEffect(() => {
       axiosClient.get('/academic-years/current/active')
           .then(({ data }) => setActiveYear(data))
           .catch(() => {});
   }, []);

  const fetchOverview = useCallback(() => {
    setLoading(true);
    Promise.all([
      axiosClient.get('/finance/overview').catch(() => ({ data: null })),
      axiosClient.get('/students?role=student&with_finance=1').catch(() =>
      axiosClient.get('/users?role=student')),
    ])
    .then(([ov, st]) => {
      setOverview(ov.data);
      setStudents(st.data.data ?? st.data);
    })
    // .catch(() => toast.error('Erreur chargement'))
    .catch(() => {})
    .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchOverview(); }, [fetchOverview]);

  const openPayment = async (student) => {
    try {
      const { data } = await axiosClient.get(`/payments/student/${student.id}`);
      setModal({
        studentId:    student.id,
        studentName:  student.name,
        installments: data.schedule ?? [],
      });
    } catch {
      toast.error('Erreur chargement échéances');
    }
  };

  const filtered = students.filter(s =>
    !search ||
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.matricule?.includes(search)
  );

  const pct = overview?.summary?.progress_pct ?? 0;

  return (
    <div className="p-4 lg:p-6 space-y-5">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <BanknotesIcon className="h-6 w-6 text-primary" />
          Finance & Écolage
        </h1>
        <p className="text-sm text-base-content/40 mt-0.5">
          Année scolaire {activeYear?.name ?? settings.academic_year ?? '—'}
        </p>
      </div>

      {/* Stat cards */}
      {overview && overview.summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label:'Total attendu', icon:BanknotesIcon,
              value: FORMAT_AR(overview.summary.total_due),
              color:'bg-base-200 text-base-content',
            },
            {
              label:'Total encaissé', icon:CheckCircleIcon,
              value: FORMAT_AR(overview.summary.total_paid),
              color:'bg-success/10 text-success',
            },
            {
              label:'Reste à collecter', icon:ExclamationCircleIcon,
              value: FORMAT_AR(overview.summary.total_rest),
              color: overview.summary.total_rest > 0
                ? 'bg-error/10 text-error'
                : 'bg-success/10 text-success',
            },
            {
              label:'Élèves à jour', icon:UserGroupIcon,
              value:`${overview.summary.paid_students} / ${overview.summary.total_students}`,
              color:'bg-info/10 text-info',
            },
          ].map(({ label, icon:Icon, value, color }) => (
            <div key={label} className="card bg-base-100 border border-base-200 shadow-sm">
              <div className="card-body p-4 gap-2">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <p className="text-xl font-extrabold mt-1 leading-tight">{value}</p>
                <p className="text-xs text-base-content/40">{label}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Progress global */}
      {overview && (
        <div className="card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-4 gap-2">
            <div className="flex justify-between">
              <span className="font-bold text-sm">Collecte globale</span>
              <span className={`font-extrabold text-sm ${
                pct >= 100 ? 'text-success' : pct >= 50 ? 'text-warning' : 'text-error'
              }`}>{pct}%</span>
            </div>
            <div className="w-full h-3 bg-base-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  pct >= 100 ? 'bg-success' : pct >= 50 ? 'bg-warning' : 'bg-error'
                }`}
                style={{ width:`${Math.min(100, pct)}%` }}
              />
            </div>
            {/* Méthodes */}
            <div className="flex flex-wrap gap-2 mt-1">
              {Object.entries(overview.by_method ?? {}).map(([m, v]) => (
                <span key={m} className={`badge ${METHOD_BADGE[m]} badge-sm gap-1`}>
                  {METHOD_LABEL[m]?.split(' ')[1] ?? m}: {FORMAT_AR(v.amount)} ({v.count})
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Impayés top */}
      {overview?.overdue?.length > 0 && (
        <div className="card bg-error/5 border border-error/20 shadow-sm">
          <div className="card-body p-4">
            <h2 className="font-bold text-sm text-error flex items-center gap-1.5">
              <ExclamationCircleIcon className="h-4 w-4" /> Top impayés
            </h2>
            <div className="space-y-1.5 mt-2">
              {overview.overdue.slice(0, 5).map((o, i) => (
                <div key={i} className="flex items-center gap-3 text-sm">
                  <span className="font-semibold min-w-0 truncate">{o.student}</span>
                  <span className="text-xs text-base-content/40 truncate">{o.label}</span>
                  <span className="ml-auto font-bold text-error shrink-0">{FORMAT_AR(o.remain)}</span>
                  {o.due_date && (
                    <span className="text-xs text-base-content/30 shrink-0">{o.due_date}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Recherche + liste élèves */}
      <div className="card bg-base-100 border border-base-200 shadow-sm">
        <div className="card-body p-0">
          <div className="px-4 py-3 border-b border-base-200">
            <div className="relative">
              <MagnifyingGlassIcon className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-40" />
              <input
                type="text" placeholder="Rechercher un élève..."
                className="input input-bordered input-sm pl-9 w-full max-w-xs"
                value={search} onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <span className="loading loading-spinner loading-lg text-primary" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table table-sm w-full">
                <thead>
                  <tr className="text-xs text-base-content/40 uppercase">
                    <th className="px-4">Élève</th>
                    <th>Classe</th>
                    <th className="text-right">Payé</th>
                    <th className="text-right">Reste</th>
                    <th className="text-center">Statut</th>
                    <th className="text-right px-4">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(s => (
                    <StudentFinanceRow
                      key={s.id} student={s}
                      onPay={() => openPayment(s)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal paiement */}
      {modal && (
        <PaymentModal
          {...modal}
          onClose={() => setModal(null)}
          onSuccess={fetchOverview}
        />
      )}
    </div>
  );
}

// ── Row avec fetch inline ─────────────────────────────────────────────────────
function StudentFinanceRow({ student, onPay }) {
  const [finance, setFinance] = useState(null);

  useEffect(() => {
    axiosClient.get(`/payments/student/${student.id}`)
      .then(({ data }) => setFinance(data.summary))
      .catch(() => {});
  }, [student.id]);

  const pct  = finance?.progress_pct ?? 0;
  const paid = finance?.total_paid ?? 0;
  const rest = finance?.total_rest ?? 0;

  return (
    <tr className="hover:bg-base-200/40 transition-colors">
      <td className="px-4">
        <div>
          <p className="font-semibold text-sm">{student.name}</p>
          <p className="text-xs text-base-content/40 font-mono">{student.matricule}</p>
        </div>
      </td>
      <td>
        <span className="badge badge-outline badge-primary badge-sm">
          {student.classe?.name ?? student.class_name ?? '—'}
        </span>
      </td>
      <td className="text-right">
        <span className="font-bold text-sm text-success">{FORMAT_AR(paid)}</span>
      </td>
      <td className="text-right">
        <span className={`font-bold text-sm ${rest > 0 ? 'text-error' : 'text-success'}`}>
          {FORMAT_AR(rest)}
        </span>
      </td>
      <td className="text-center">
        {finance ? (
          finance.is_up_to_date ? (
            <span className="badge badge-success badge-sm">À jour</span>
          ) : pct > 0 ? (
            <span className="badge badge-warning badge-sm">Partiel {pct}%</span>
          ) : (
            <span className="badge badge-error badge-sm">Impayé</span>
          )
        ) : (
          <span className="loading loading-dots loading-xs" />
        )}
      </td>
      <td className="text-right px-4">
        {rest > 0 && (
          <button onClick={onPay}
            className="btn btn-xs btn-primary gap-1">
            <PlusCircleIcon className="h-3.5 w-3.5" /> Payer
          </button>
        )}
      </td>
    </tr>
  );
}
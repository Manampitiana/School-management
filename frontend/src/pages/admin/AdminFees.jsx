import { useState, useEffect, useCallback } from 'react';
import axiosClient from '../../services/axios';
import { useSettings } from '../../contexts/SettingsContext';
import toast from 'react-hot-toast';
import {
  BanknotesIcon, PlusIcon, XMarkIcon, TrashIcon,
  UserGroupIcon, CheckCircleIcon, PencilIcon,
  CalendarDaysIcon,
} from '@heroicons/react/24/outline';

const FORMAT_AR = (n) =>
  n != null ? Number(n).toLocaleString('fr-FR') + ' Ar' : '—';

// ✅ mensuel ajouté
const TYPE_OPTS = [
  { value:'scolarite',   label:'Frais de scolarité' },
  { value:'mensuel',     label:'Écolage mensuel' },
  { value:'inscription', label:"Frais d'inscription" },
  { value:'cantine',     label:'Cantine' },
  { value:'transport',   label:'Transport' },
  { value:'tenue',       label:'Tenue scolaire' },
  { value:'autre',       label:'Autre' },
];

const TYPE_BADGE = {
  scolarite:   'badge-primary',
  mensuel:     'badge-success',
  inscription: 'badge-secondary',
  cantine:     'badge-accent',
  transport:   'badge-info',
  tenue:       'badge-warning',
  autre:       'badge-ghost',
};

// Mois de l'année scolaire (Septembre → Août)
const MOIS_SCOLAIRES = [
  { num: 9,  label: 'Septembre' },
  { num: 10, label: 'Octobre'   },
  { num: 11, label: 'Novembre'  },
  { num: 12, label: 'Décembre'  },
  { num: 1,  label: 'Janvier'   },
  { num: 2,  label: 'Février'   },
  { num: 3,  label: 'Mars'      },
  { num: 4,  label: 'Avril'     },
  { num: 5,  label: 'Mai'       },
  { num: 6,  label: 'Juin'      },
  { num: 7,  label: 'Juillet'   },
  { num: 8,  label: 'Août'      },
];

// Génère les dates limite (dernier jour de chaque mois)
function getDueDate(moisNum, anneeDebut) {
  // Sept-Déc → anneeDebut, Jan-Août → anneeDebut+1
  const year = moisNum >= 9 ? anneeDebut : anneeDebut + 1;
  const lastDay = new Date(year, moisNum, 0).getDate();
  return `${year}-${String(moisNum).padStart(2, '0')}-${lastDay}`;
}

// ── Modal mensuel ─────────────────────────────────────────────────────────────
function MensuelModal({ fee, onClose, onSuccess }) {
  // Année de début = extraire depuis activeYear (ex: "2026-2027" → 2026)
  const anneeDebut = parseInt(fee.academic_year_name?.split('-')[0]) || new Date().getFullYear();
  const montantMensuel = Math.round(fee.amount / 12);

  const [installments, setInstallments] = useState(
    MOIS_SCOLAIRES.map(m => ({
      label:    `Écolage ${m.label} ${m.num >= 9 ? anneeDebut : anneeDebut + 1}`,
      amount:   montantMensuel,
      due_date: getDueDate(m.num, anneeDebut),
      mois:     m.label,
    }))
  );
  const [saving, setSaving] = useState(false);

  const total = installments.reduce((s, i) => s + (parseFloat(i.amount) || 0), 0);

  const updateAmount = (idx, value) =>
    setInstallments(prev => prev.map((r, i) => i === idx ? { ...r, amount: value } : r));

  const updateDate = (idx, value) =>
    setInstallments(prev => prev.map((r, i) => i === idx ? { ...r, due_date: value } : r));

  // Répartition égale automatique
  const repartirEgal = () => {
    const montant = Math.round(fee.amount / 12);
    const reste   = fee.amount - montant * 12;
    setInstallments(prev => prev.map((r, i) => ({
      ...r,
      amount: i === 0 ? montant + reste : montant, // différence sur premier mois
    })));
  };

  const handleAssign = async () => {
    if (installments.some(i => !i.amount || i.amount <= 0)) {
      return toast.error('Tous les montants doivent être > 0');
    }
    setSaving(true);
    try {
      const { data } = await axiosClient.post(`/fees/${fee.id}/assign`, {
        installments: installments.map(({ label, amount, due_date }) => ({
          label,
          amount: parseFloat(amount),
          due_date: due_date || null,
        })),
      });
      toast.success(data.message);
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur');
    } finally {
      setSaving(false);
    }
  };

  const diffTotal = Math.abs(total - fee.amount);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-base-100 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-base-200 shrink-0">
          <div>
            <h3 className="font-extrabold flex items-center gap-2">
              <CalendarDaysIcon className="h-5 w-5 text-success" />
              Écolage mensuel — Assigner aux élèves
            </h3>
            <p className="text-sm text-base-content/40 mt-0.5">{fee.label}</p>
          </div>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-square">
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Info + bouton répartir */}
        <div className="px-5 pt-4 shrink-0">
          <div className="flex items-center justify-between bg-base-200/50 rounded-xl p-3">
            <div>
              <p className="font-semibold text-sm">
                Montant annuel: <span className="text-primary">{FORMAT_AR(fee.amount)}</span>
              </p>
              <p className="text-xs text-base-content/40 mt-0.5">
                Classe: {fee.class_name ?? 'Toutes'} · 12 mensualités
              </p>
            </div>
            <button
              onClick={repartirEgal}
              className="btn btn-outline btn-xs gap-1"
            >
              <CheckCircleIcon className="h-3.5 w-3.5" />
              Répartir égal
            </button>
          </div>
        </div>

        {/* Table des 12 mois — scrollable */}
        <div className="flex-1 overflow-y-auto px-5 py-3">
          <table className="table table-sm w-full">
            <thead className="sticky top-0 bg-base-100">
              <tr className="text-xs text-base-content/40 uppercase">
                <th className="w-6">#</th>
                <th>Mois</th>
                <th>Libellé</th>
                <th className="text-right">Montant (Ar)</th>
                <th>Date limite</th>
              </tr>
            </thead>
            <tbody>
              {installments.map((inst, i) => (
                <tr key={i} className="hover:bg-base-200/30">
                  <td className="text-base-content/30 text-xs font-mono">{i + 1}</td>
                  <td>
                    <span className="badge badge-outline badge-sm badge-success font-semibold">
                      {inst.mois}
                    </span>
                  </td>
                  <td>
                    <p className="text-xs text-base-content/60 truncate max-w-[160px]">
                      {inst.label}
                    </p>
                  </td>
                  <td className="text-right">
                    <input
                      type="number"
                      className="input input-bordered input-xs w-28 text-right"
                      value={inst.amount}
                      min="1"
                      onChange={e => updateAmount(i, e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="date"
                      className="input input-bordered input-xs w-36"
                      value={inst.due_date}
                      onChange={e => updateDate(i, e.target.value)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer — total + boutons */}
        <div className="px-5 pb-5 pt-3 border-t border-base-200 shrink-0 space-y-3">
          {/* Vérification total */}
          <div className={`flex justify-between items-center p-3 rounded-xl text-sm font-semibold
            ${diffTotal < 1 ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}>
            <span>Total 12 mois:</span>
            <span>{FORMAT_AR(total)}</span>
            {diffTotal >= 1 && (
              <span className="text-xs opacity-70">
                (différence: {FORMAT_AR(diffTotal)} — cliquer "Répartir égal")
              </span>
            )}
            {diffTotal < 1 && (
              <CheckCircleIcon className="h-4 w-4" />
            )}
          </div>

          <div className="flex gap-2">
            <button onClick={onClose} className="btn btn-ghost flex-1">Annuler</button>
            <button
              onClick={handleAssign}
              disabled={saving}
              className="btn btn-success flex-1 gap-1"
            >
              {saving
                ? <span className="loading loading-spinner loading-xs" />
                : <UserGroupIcon className="h-4 w-4" />
              }
              {saving ? 'Assignation...' : 'Assigner les 12 mois aux élèves'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Modal créer / éditer tarif ────────────────────────────────────────────────
function FeeModal({ fee = null, classes, academicYearId, onClose, onSuccess }) {
  const isEdit = !!fee;
  const [form, setForm] = useState({
    class_id:         fee?.class_id         ?? '',
    academic_year_id: fee?.academic_year_id ?? academicYearId ?? '',
    label:            fee?.label            ?? '',
    amount:           fee?.amount           ?? '',
    type:             fee?.type             ?? 'scolarite',
    description:      fee?.description      ?? '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!form.label || !form.amount) {
      return toast.error('Remplissez le libellé et le montant');
    }
    setSaving(true);
    try {
      if (isEdit) {
        await axiosClient.put(`/fees/${fee.id}`, form);
        toast.success('Tarif modifié');
      } else {
        await axiosClient.post('/fees', { ...form, amount: parseFloat(form.amount) });
        toast.success('Tarif créé');
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-base-100 rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between px-5 py-4 border-b border-base-200">
          <div className="flex items-center gap-2">
            <BanknotesIcon className="h-5 w-5 text-primary" />
            <h3 className="font-extrabold">
              {isEdit ? 'Modifier le tarif' : 'Nouveau tarif'}
            </h3>
          </div>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-square">
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text font-semibold">Libellé <span className="text-error">*</span></span>
            </label>
            <input type="text" className="input input-bordered"
              placeholder="Ex: Écolage mensuel 2026-2027"
              value={form.label}
              onChange={e => setForm(f => ({ ...f, label: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold">Type <span className="text-error">*</span></span>
              </label>
              <select className="select select-bordered"
                value={form.type}
                onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                {TYPE_OPTS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              {/* ✅ Info si mensuel */}
              {form.type === 'mensuel' && (
                <p className="text-xs text-success mt-1 flex items-center gap-1">
                  <CalendarDaysIcon className="h-3.5 w-3.5" />
                  Générera 12 tranches automatiquement
                </p>
              )}
            </div>
            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold">
                  {form.type === 'mensuel' ? 'Montant annuel (Ar)' : 'Montant total (Ar)'}
                  <span className="text-error"> *</span>
                </span>
              </label>
              <input type="number" className="input input-bordered"
                placeholder={form.type === 'mensuel' ? '120 000 (= 10 000/mois)' : '1 200 000'}
                min="1"
                value={form.amount}
                onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
              />
              {/* Affiche montant mensuel estimé */}
              {form.type === 'mensuel' && form.amount > 0 && (
                <p className="text-xs text-base-content/40 mt-1">
                  ≈ {FORMAT_AR(Math.round(parseFloat(form.amount) / 12))} / mois
                </p>
              )}
            </div>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-semibold">Classe</span>
              <span className="label-text-alt text-base-content/40">Laisser vide = toutes classes</span>
            </label>
            <select className="select select-bordered"
              value={form.class_id}
              onChange={e => setForm(f => ({ ...f, class_id: e.target.value }))}>
              <option value="">Toutes les classes</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-semibold">Description (optionnel)</span>
            </label>
            <textarea className="textarea textarea-bordered textarea-sm" rows={2}
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
          </div>
        </div>

        <div className="flex gap-2 px-5 pb-5">
          <button onClick={onClose} className="btn btn-ghost flex-1">Annuler</button>
          <button onClick={handleSubmit} disabled={saving} className="btn btn-primary flex-1 gap-1">
            {saving
              ? <span className="loading loading-spinner loading-xs" />
              : <CheckCircleIcon className="h-4 w-4" />
            }
            {saving ? 'Enregistrement...' : isEdit ? 'Modifier' : 'Créer le tarif'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Modal assigner (tranches libres) ──────────────────────────────────────────
function AssignModal({ fee, onClose, onSuccess }) {
  const [installments, setInstallments] = useState([
    { label:'Tranche 1 - T1', amount: Math.round(fee.amount / 3), due_date:'' },
    { label:'Tranche 2 - T2', amount: Math.round(fee.amount / 3), due_date:'' },
    { label:'Tranche 3 - T3', amount: fee.amount - 2 * Math.round(fee.amount / 3), due_date:'' },
  ]);
  const [saving, setSaving] = useState(false);

  const total = installments.reduce((s, i) => s + (parseFloat(i.amount) || 0), 0);

  const addRow = () => setInstallments(prev => [
    ...prev,
    { label:`Tranche ${prev.length + 1}`, amount: 0, due_date:'' }
  ]);
  const removeRow = (idx) => setInstallments(prev => prev.filter((_, i) => i !== idx));
  const updateRow = (idx, key, value) =>
    setInstallments(prev => prev.map((r, i) => i === idx ? { ...r, [key]: value } : r));

  const handleAssign = async () => {
    if (installments.some(i => !i.label || !i.amount)) {
      return toast.error('Remplissez toutes les tranches');
    }
    setSaving(true);
    try {
      const { data } = await axiosClient.post(`/fees/${fee.id}/assign`, { installments });
      toast.success(data.message);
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
      <div className="bg-base-100 rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between px-5 py-4 border-b border-base-200">
          <div>
            <h3 className="font-extrabold flex items-center gap-2">
              <UserGroupIcon className="h-5 w-5 text-success" />
              Assigner aux élèves
            </h3>
            <p className="text-sm text-base-content/40 mt-0.5">{fee.label}</p>
          </div>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-square">
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="bg-base-200/50 rounded-xl p-3 text-sm">
            <p className="font-semibold">
              Montant total: <span className="text-primary">{FORMAT_AR(fee.amount)}</span>
            </p>
            <p className="text-base-content/40 text-xs mt-0.5">
              Classe: {fee.class_name ?? 'Toutes'} · Définissez les tranches de paiement
            </p>
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-base-content/40 px-1">
              <span className="col-span-4">Libellé</span>
              <span className="col-span-3 text-right">Montant (Ar)</span>
              <span className="col-span-4">Date limite</span>
              <span className="col-span-1" />
            </div>
            {installments.map((inst, i) => (
              <div key={i} className="grid grid-cols-12 gap-2 items-center">
                <input type="text" className="input input-bordered input-sm col-span-4"
                  value={inst.label} onChange={e => updateRow(i, 'label', e.target.value)} />
                <input type="number" className="input input-bordered input-sm col-span-3"
                  value={inst.amount} onChange={e => updateRow(i, 'amount', e.target.value)} />
                <input type="date" className="input input-bordered input-sm col-span-4"
                  value={inst.due_date} onChange={e => updateRow(i, 'due_date', e.target.value)} />
                <button onClick={() => removeRow(i)}
                  className="btn btn-ghost btn-xs btn-square col-span-1 text-error">
                  <TrashIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            <button onClick={addRow} className="btn btn-outline btn-sm w-full gap-1 mt-1">
              <PlusIcon className="h-3.5 w-3.5" /> Ajouter une tranche
            </button>
          </div>

          <div className={`flex justify-between items-center p-3 rounded-xl text-sm font-semibold
            ${Math.abs(total - fee.amount) < 1 ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}>
            <span>Total tranches:</span>
            <span>{FORMAT_AR(total)}</span>
            {Math.abs(total - fee.amount) >= 1 && (
              <span className="text-xs opacity-70">(différence: {FORMAT_AR(Math.abs(total - fee.amount))})</span>
            )}
          </div>
        </div>

        <div className="flex gap-2 px-5 pb-5">
          <button onClick={onClose} className="btn btn-ghost flex-1">Annuler</button>
          <button onClick={handleAssign} disabled={saving} className="btn btn-success flex-1 gap-1">
            {saving ? <span className="loading loading-spinner loading-xs" /> : <UserGroupIcon className="h-4 w-4" />}
            {saving ? 'Assignation...' : 'Assigner aux élèves'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Fee card ──────────────────────────────────────────────────────────────────
function FeeCard({ fee, onEdit, onAssign, onDelete }) {
  return (
    <div className="card bg-base-100 border border-base-200 shadow-sm">
      <div className="card-body p-4 gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`badge ${TYPE_BADGE[fee.type] ?? 'badge-ghost'} badge-sm font-semibold`}>
                {TYPE_OPTS.find(t => t.value === fee.type)?.label ?? fee.type}
              </span>
              {/* ✅ Badge mensuel spécial */}
              {fee.type === 'mensuel' && (
                <span className="badge badge-outline badge-success badge-sm gap-1">
                  <CalendarDaysIcon className="h-3 w-3" /> 12 mois
                </span>
              )}
              {fee.class_name && (
                <span className="badge badge-outline badge-primary badge-sm">{fee.class_name}</span>
              )}
              {!fee.is_active && (
                <span className="badge badge-neutral badge-sm">Inactif</span>
              )}
            </div>
            <p className="font-bold text-sm mt-1.5">{fee.label}</p>
            {fee.description && (
              <p className="text-xs text-base-content/40 mt-0.5">{fee.description}</p>
            )}
            {/* Info montant mensuel */}
            {fee.type === 'mensuel' && (
              <p className="text-xs text-success mt-0.5">
                ≈ {FORMAT_AR(Math.round(fee.amount / 12))} / mois
              </p>
            )}
          </div>
          <div className="text-right shrink-0">
            <p className="font-extrabold text-lg text-primary leading-tight">
              {FORMAT_AR(fee.amount)}
            </p>
            <p className="text-xs text-base-content/30">
              {fee.type === 'mensuel' ? 'montant annuel' : 'montant total'}
            </p>
          </div>
        </div>

        <div className="flex gap-2 pt-1 border-t border-base-200">
          <button onClick={() => onAssign(fee)} className="btn btn-success btn-xs gap-1 flex-1">
            <UserGroupIcon className="h-3.5 w-3.5" />
            {fee.type === 'mensuel' ? '12 mois' : 'Assigner'}
          </button>
          <button onClick={() => onEdit(fee)} className="btn btn-ghost btn-xs gap-1">
            <PencilIcon className="h-3.5 w-3.5" /> Modifier
          </button>
          <button onClick={() => onDelete(fee.id)} className="btn btn-ghost btn-xs text-error gap-1">
            <TrashIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Page principale ────────────────────────────────────────────────────────────
export default function AdminFees() {
  const { settings } = useSettings();
  const [fees,     setFees]     = useState([]);
  const [classes,  setClasses]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [modal,    setModal]    = useState(null);
  const [selected, setSelected] = useState(null);
  const [filterType,  setFilterType]  = useState('');
  const [filterClass, setFilterClass] = useState('');
  // Ampio state + fetch
  const [activeYear, setActiveYear] = useState(null);

  useEffect(() => {
      axiosClient.get('/academic-years/current/active')
          .then(({ data }) => setActiveYear(data))
          .catch(() => {});
  }, []);

  const fetchFees = useCallback(() => {
    setLoading(true);
    Promise.all([
      axiosClient.get('/fees'),
      axiosClient.get('/classes'),
    ])
    .then(([f, c]) => {
      setFees(f.data.data ?? f.data);
      setClasses(c.data.data ?? c.data);
    })
    .catch(() => toast.error('Erreur chargement'))
    .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchFees(); }, [fetchFees]);

  // const handleDelete = async (id) => {
  //   if (!confirm('Supprimer ce tarif ?')) return;
  //   try {
  //     await axiosClient.delete(`/fees/${id}`);
  //     toast.success('Tarif supprimé');
  //     fetchFees();
  //   } catch {
  //     toast.error('Erreur suppression');
  //   }
  // };
  const handleDelete = async (id) => {
    try {
        const { data } = await axiosClient.delete(`/fees/${id}`);
        
        if (data.action === 'deactivated') {
            toast.success(data.message);
            // Mampiseho badge "Inactif" fa tsy fafana ao amin'ny liste
            setFees(f => f.map(fee => 
                fee.id === id ? { ...fee, is_active: false } : fee
            ));
        } else {
            toast.success(data.message);
            // Fafana avy amin'ny liste
            setFees(f => f.filter(fee => fee.id !== id));
        }
    } catch {
        toast.error('Erreur suppression');
    }
};

  const filtered = fees.filter(f => {
    if (filterType  && f.type     !== filterType)                   return false;
    if (filterClass && String(f.class_id) !== String(filterClass)) return false;
    return true;
  });

  const totalAmount = filtered.reduce((s, f) => s + (f.amount ?? 0), 0);

  // ✅ Ouvre le bon modal selon le type
  const handleAssign = (fee) => {
    setSelected(fee);
    setModal(fee.type === 'mensuel' ? 'assign-mensuel' : 'assign');
  };

  return (
    <div className="p-4 lg:p-6 space-y-5">

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <BanknotesIcon className="h-6 w-6 text-primary" />
            Gestion des Tarifs
          </h1>
          <p className="text-sm text-base-content/40 mt-0.5">
            Année scolaire {activeYear?.name ?? settings.academic_year ?? '—'}
          </p>
        </div>
        <button
          onClick={() => { setSelected(null); setModal('create'); }}
          className="btn btn-primary gap-2 shrink-0">
          <PlusIcon className="h-4 w-4" /> Nouveau tarif
        </button>
      </div>

      {/* Filtres */}
      <div className="card bg-base-100 border border-base-200 shadow-sm">
        <div className="card-body p-3">
          <div className="flex flex-wrap gap-2 items-center">
            <select className="select select-bordered select-sm"
              value={filterType}
              onChange={e => setFilterType(e.target.value)}>
              <option value="">Tous les types</option>
              {TYPE_OPTS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <select className="select select-bordered select-sm"
              value={filterClass}
              onChange={e => setFilterClass(e.target.value)}>
              <option value="">Toutes les classes</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <div className="ml-auto text-sm text-base-content/40">
              {filtered.length} tarif{filtered.length > 1 ? 's' : ''}
              {' · '}Total: <span className="font-bold text-base-content">{FORMAT_AR(totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Liste */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body items-center py-16 text-base-content/30">
            <BanknotesIcon className="h-12 w-12 opacity-30 mb-3" />
            <p className="font-semibold">Aucun tarif défini</p>
            <button onClick={() => { setSelected(null); setModal('create'); }}
              className="btn btn-primary btn-sm mt-4 gap-1">
              <PlusIcon className="h-4 w-4" /> Créer un tarif
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(fee => (
            <FeeCard
              key={fee.id}
              fee={{ ...fee, class_name: classes.find(c => c.id === fee.class_id)?.name }}
              onEdit={f => { setSelected(f); setModal('edit'); }}
              onAssign={handleAssign}   // ✅ dispatch selon type
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      {(modal === 'create' || modal === 'edit') && (
        <FeeModal
          fee={modal === 'edit' ? selected : null}
          classes={classes}
          academicYearId={activeYear?.id}
          onClose={() => setModal(null)}
          onSuccess={fetchFees}
        />
      )}

      {/* ✅ Modal tranches libres (scolarite, inscription, etc.) */}
      {modal === 'assign' && selected && (
        <AssignModal
          fee={selected}
          onClose={() => setModal(null)}
          onSuccess={fetchFees}
        />
      )}

      {/* ✅ Modal 12 mois (mensuel) */}
      {modal === 'assign-mensuel' && selected && (
        <MensuelModal
          fee={{
            ...selected,
            academic_year_name: activeYear?.name ?? settings.academic_year,
          }}
          onClose={() => setModal(null)}
          onSuccess={fetchFees}
        />
      )}
    </div>
  );
}
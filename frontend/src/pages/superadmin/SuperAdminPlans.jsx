// ── src/pages/superadmin/SuperAdminPlans.jsx ──────────────────────────────────

import { useEffect, useState } from 'react';
import {
  PlusIcon, PencilIcon, TrashIcon, CheckCircleIcon,
  XMarkIcon, CurrencyDollarIcon, SparklesIcon,
} from '@heroicons/react/24/outline';
import axiosClient from '../../services/axios';
import toast from 'react-hot-toast';

// ── Plan Form Modal ───────────────────────────────────────────────────────────
function PlanModal({ plan, onClose, onSaved }) {
  const isEdit = !!plan?.id;

  const [form, setForm] = useState({
    name:         plan?.name         ?? '',
    slug:         plan?.slug         ?? '',
    price:        plan?.price        ?? 0,
    currency:     plan?.currency     ?? 'MGA',
    period:       plan?.period       ?? 'mois',
    is_free:      plan?.is_free      ?? false,
    is_contact:   plan?.is_contact   ?? false,
    highlighted:  plan?.highlighted  ?? false,
    max_students: plan?.max_students ?? '',
    max_classes:  plan?.max_classes  ?? '',
    active:       plan?.active       ?? true,
    features:     Array.isArray(plan?.features)
      ? plan.features
      : (typeof plan?.features === 'string' ? JSON.parse(plan.features) : []),
  });

  const [newFeature, setNewFeature] = useState('');
  const [saving,     setSaving]     = useState(false);
  const [errors,     setErrors]     = useState({});

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const addFeature = () => {
    if (!newFeature.trim()) return;
    set('features', [...form.features, newFeature.trim()]);
    setNewFeature('');
  };

  const removeFeature = (i) => {
    set('features', form.features.filter((_, idx) => idx !== i));
  };

  const handleSave = async () => {
    setSaving(true);
    setErrors({});
    try {
      const payload = {
        ...form,
        price:        Number(form.price),
        max_students: form.max_students ? Number(form.max_students) : null,
        max_classes:  form.max_classes  ? Number(form.max_classes)  : null,
        period:       form.is_free || form.is_contact ? null : form.period,
      };

      if (isEdit) {
        const { data } = await axiosClient.put(`/superadmin/plans/${plan.id}`, payload);
        toast.success(data.message);
      } else {
        const { data } = await axiosClient.post('/superadmin/plans', payload);
        toast.success(data.message);
      }
      onSaved();
    } catch (err) {
      const errs = err.response?.data?.errors ?? {};
      setErrors(errs);
      toast.error(err.response?.data?.message ?? 'Erreur');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal modal-open">
      <div className="modal-box max-w-2xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-lg">
            {isEdit ? `Modifier — ${plan.name}` : 'Nouveau plan'}
          </h3>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-circle">
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          {/* Nom */}
          <div className="form-control">
            <label className="label py-1"><span className="label-text font-semibold text-sm">Nom *</span></label>
            <input className={`input input-bordered ${errors.name ? 'input-error' : ''}`}
              value={form.name}
              onChange={e => {
                set('name', e.target.value);
                if (!isEdit) set('slug', e.target.value.toLowerCase().normalize('NFD')
                  .replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''));
              }} />
            {errors.name && <p className="text-error text-xs mt-1">{errors.name[0]}</p>}
          </div>

          {/* Slug */}
          <div className="form-control">
            <label className="label py-1"><span className="label-text font-semibold text-sm">Slug *</span></label>
            <input className={`input input-bordered font-mono ${errors.slug ? 'input-error' : ''}`}
              value={form.slug} onChange={e => set('slug', e.target.value)}
              disabled={isEdit} placeholder="ex: etablissement" />
            {errors.slug && <p className="text-error text-xs mt-1">{errors.slug[0]}</p>}
          </div>

          {/* Prix */}
          <div className="form-control">
            <label className="label py-1"><span className="label-text font-semibold text-sm">Prix</span></label>
            <div className="input-group">
              <input type="number" className="input input-bordered flex-1"
                value={form.price} onChange={e => set('price', e.target.value)}
                disabled={form.is_free || form.is_contact} min={0} />
              <span className="bg-base-200 px-3 flex items-center text-sm border border-base-300 rounded-r-lg">
                {form.currency}
              </span>
            </div>
          </div>

          {/* Période */}
          <div className="form-control">
            <label className="label py-1"><span className="label-text font-semibold text-sm">Période</span></label>
            <select className="select select-bordered"
              value={form.period ?? ''}
              onChange={e => set('period', e.target.value)}
              disabled={form.is_free || form.is_contact}>
              <option value="mois">Par mois</option>
              <option value="an">Par an</option>
              <option value="">Aucune</option>
            </select>
          </div>

          {/* Max students */}
          <div className="form-control">
            <label className="label py-1"><span className="label-text font-semibold text-sm">Max élèves</span></label>
            <input type="number" className="input input-bordered"
              value={form.max_students} onChange={e => set('max_students', e.target.value)}
              placeholder="Illimité" min={1} />
          </div>

          {/* Max classes */}
          <div className="form-control">
            <label className="label py-1"><span className="label-text font-semibold text-sm">Max classes</span></label>
            <input type="number" className="input input-bordered"
              value={form.max_classes} onChange={e => set('max_classes', e.target.value)}
              placeholder="Illimité" min={1} />
          </div>
        </div>

        {/* Toggles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          {[
            { key: 'is_free',     label: 'Gratuit'     },
            { key: 'is_contact',  label: 'Sur devis'   },
            { key: 'highlighted', label: 'Mis en avant'},
            { key: 'active',      label: 'Actif'       },
          ].map(({ key, label }) => (
            <label key={key} className="flex items-center gap-2 cursor-pointer bg-base-200/50 rounded-xl p-3">
              <input type="checkbox" className="toggle toggle-sm toggle-primary"
                checked={form[key]} onChange={e => set(key, e.target.checked)} />
              <span className="text-sm font-semibold">{label}</span>
            </label>
          ))}
        </div>

        {/* Features */}
        <div className="mt-4">
          <label className="label py-1"><span className="label-text font-semibold text-sm">Fonctionnalités incluses</span></label>
          <div className="space-y-2 mb-2">
            {form.features.map((f, i) => (
              <div key={i} className="flex items-center gap-2 bg-base-200/50 rounded-lg px-3 py-1.5">
                <CheckCircleIcon className="h-4 w-4 text-success shrink-0" />
                <span className="text-sm flex-1">{f}</span>
                <button onClick={() => removeFeature(i)}
                  className="btn btn-ghost btn-xs btn-circle text-error">
                  <XMarkIcon className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input className="input input-bordered input-sm flex-1"
              placeholder="Ex: Bulletins PDF illimités"
              value={newFeature}
              onChange={e => setNewFeature(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addFeature()} />
            <button onClick={addFeature} className="btn btn-sm btn-outline gap-1">
              <PlusIcon className="h-4 w-4" /> Ajouter
            </button>
          </div>
        </div>

        <div className="modal-action">
          <button onClick={onClose} className="btn btn-ghost">Annuler</button>
          <button onClick={handleSave} disabled={saving} className="btn btn-primary gap-2">
            {saving ? <span className="loading loading-spinner loading-xs" /> : <CheckCircleIcon className="h-4 w-4" />}
            {isEdit ? 'Enregistrer' : 'Créer le plan'}
          </button>
        </div>
      </div>
      <div className="modal-backdrop" onClick={onClose} />
    </div>
  );
}

// ── Delete Confirm Modal ──────────────────────────────────────────────────────
function DeleteModal({ plan, onClose, onDeleted }) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await axiosClient.delete(`/superadmin/plans/${plan.id}`);
      toast.success(`Plan ${plan.name} supprimé`);
      onDeleted();
    } catch (err) {
      toast.error(err.response?.data?.error ?? 'Erreur');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="modal modal-open">
      <div className="modal-box max-w-sm">
        <h3 className="font-bold text-lg text-error mb-2">Supprimer {plan.name} ?</h3>
        <p className="text-sm text-base-content/60">
          Cette action est irréversible. Les écoles déjà abonnées ne seront pas affectées.
        </p>
        <div className="modal-action">
          <button onClick={onClose} className="btn btn-ghost">Annuler</button>
          <button onClick={handleDelete} disabled={deleting} className="btn btn-error gap-2">
            {deleting ? <span className="loading loading-spinner loading-xs" /> : <TrashIcon className="h-4 w-4" />}
            Supprimer
          </button>
        </div>
      </div>
      <div className="modal-backdrop" onClick={onClose} />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
export default function SuperAdminPlans() {
  const [plans,   setPlans]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal,   setModal]   = useState(null); // { type: 'edit'|'create'|'delete', plan? }

  const fetchPlans = () => {
    setLoading(true);
    axiosClient.get('/superadmin/plans')
      .then(({ data }) => setPlans(data))
      .catch(() => toast.error('Erreur chargement plans'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPlans(); }, []);

  const totalMRR = plans
    .filter(p => !p.is_free && !p.is_contact)
    .reduce((sum, p) => sum + (p.price * (p.active_count ?? 0)), 0);

  return (
    <div className="p-4 lg:p-6 space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <SparklesIcon className="h-6 w-6 text-primary" />
            Gestion des Plans
          </h1>
          <p className="text-sm text-base-content/50">Modifiez les tarifs et fonctionnalités</p>
        </div>
        <button onClick={() => setModal({ type: 'create' })}
          className="btn btn-primary gap-2">
          <PlusIcon className="h-4 w-4" /> Nouveau plan
        </button>
      </div>

      {/* MRR rapide */}
      <div className="card bg-success/10 border border-success/20 shadow-sm">
        <div className="card-body p-4 flex-row items-center gap-3">
          <CurrencyDollarIcon className="h-8 w-8 text-success" />
          <div>
            <p className="text-xl font-extrabold text-success">{totalMRR.toLocaleString()} Ar</p>
            <p className="text-xs text-base-content/50">MRR actuel basé sur les abonnements actifs</p>
          </div>
        </div>
      </div>

      {/* Plans cards */}
      {loading ? (
        <div className="flex justify-center py-16">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plans.map(plan => {
            const features = typeof plan.features === 'string'
              ? JSON.parse(plan.features) : (plan.features ?? []);
            const revenue = !plan.is_free && !plan.is_contact
              ? plan.price * (plan.active_count ?? 0) : 0;

            return (
              <div key={plan.id}
                className={`card border shadow-sm ${
                  plan.highlighted
                    ? 'bg-primary/5 border-primary'
                    : 'bg-base-100 border-base-200'
                } ${!plan.active ? 'opacity-50' : ''}`}>
                <div className="card-body p-5">

                  {/* Badges */}
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    {plan.highlighted && <span className="badge badge-primary badge-sm">Populaire</span>}
                    {!plan.active    && <span className="badge badge-ghost badge-sm">Inactif</span>}
                    {plan.is_free    && <span className="badge badge-success badge-sm">Gratuit</span>}
                    {plan.is_contact && <span className="badge badge-warning badge-sm">Sur devis</span>}
                  </div>

                  <h3 className="font-extrabold text-lg">{plan.name}</h3>

                  {/* Prix */}
                  <div className="my-2">
                    <span className="text-3xl font-extrabold text-primary">
                      {plan.is_free ? 'Gratuit' : plan.is_contact ? 'Sur devis' : `${Number(plan.price).toLocaleString()} Ar`}
                    </span>
                    {plan.period && !plan.is_free && !plan.is_contact && (
                      <span className="text-sm text-base-content/50 ml-1">/{plan.period}</span>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <div className="bg-base-200/50 rounded-lg p-2 text-center">
                      <p className="text-lg font-bold text-primary">{plan.active_count ?? 0}</p>
                      <p className="text-xs text-base-content/50">écoles actives</p>
                    </div>
                    <div className="bg-base-200/50 rounded-lg p-2 text-center">
                      <p className="text-lg font-bold text-success">
                        {revenue > 0 ? `${revenue.toLocaleString()}` : '—'}
                      </p>
                      <p className="text-xs text-base-content/50">Ar/mois</p>
                    </div>
                  </div>

                  {/* Features */}
                  <ul className="space-y-1 mb-4 flex-1">
                    {features.map((f, i) => (
                      <li key={i} className="flex items-center gap-1.5 text-xs text-base-content/70">
                        <CheckCircleIcon className="h-3.5 w-3.5 text-success shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>

                  {/* Limites */}
                  {(plan.max_students || plan.max_classes) && (
                    <p className="text-xs text-base-content/40 mb-3">
                      {plan.max_students ? `Max ${plan.max_students} élèves` : 'Élèves illimités'}
                      {' · '}
                      {plan.max_classes ? `${plan.max_classes} classe(s)` : 'Classes illimitées'}
                    </p>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button onClick={() => setModal({ type: 'edit', plan })}
                      className="btn btn-outline btn-sm flex-1 gap-1">
                      <PencilIcon className="h-3.5 w-3.5" /> Modifier
                    </button>
                    <button onClick={() => setModal({ type: 'delete', plan })}
                      className="btn btn-ghost btn-sm btn-square text-error"
                      disabled={(plan.active_count ?? 0) > 0}>
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>

                  {(plan.active_count ?? 0) > 0 && (
                    <p className="text-xs text-base-content/40 text-center mt-1">
                      Suppression impossible — {plan.active_count} école(s) active(s)
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      {modal?.type === 'create' && (
        <PlanModal onClose={() => setModal(null)} onSaved={() => { setModal(null); fetchPlans(); }} />
      )}
      {modal?.type === 'edit' && (
        <PlanModal plan={modal.plan} onClose={() => setModal(null)} onSaved={() => { setModal(null); fetchPlans(); }} />
      )}
      {modal?.type === 'delete' && (
        <DeleteModal plan={modal.plan} onClose={() => setModal(null)} onDeleted={() => { setModal(null); fetchPlans(); }} />
      )}
    </div>
  );
}
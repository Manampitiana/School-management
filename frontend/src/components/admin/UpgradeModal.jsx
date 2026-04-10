// ── src/components/UpgradeModal.jsx ──────────────────────────────────────────

import { useState } from 'react';
import {
  XMarkIcon, DevicePhoneMobileIcon, BanknotesIcon,
  CheckCircleIcon, ClockIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import axiosClient from '../../services/axios';

const METHOD_INFO = {
  mvola: {
    label: 'MVola',
    color: 'btn-error',
    icon: '📱',
    hint: 'Envoyez au : 034 XX XXX XX — Objet: Upgrade SchoolSaaS',
  },
  orange: {
    label: 'Orange Money',
    color: 'btn-warning',
    icon: '🟠',
    hint: 'Envoyez au : 032 XX XXX XX — Objet: Upgrade SchoolSaaS',
  },
  virement: {
    label: 'Virement bancaire',
    color: 'btn-info',
    icon: '🏦',
    hint: 'BFV-SG · Compte: 00040 12345 — Réf: SchoolSaaS Upgrade',
  },
  cheque: {
    label: 'Chèque',
    color: 'btn-neutral',
    icon: '📄',
    hint: 'Chèque à l\'ordre de SchoolSaaS MG — À envoyer à notre adresse.',
  },
};

export default function UpgradeModal({ plan, onClose, onSuccess }) {
  const [step,      setStep]      = useState(1); // 1=méthode, 2=détails, 3=succès
  const [method,    setMethod]    = useState('');
  const [reference, setReference] = useState('');
  const [phone,     setPhone]     = useState('');
  const [note,      setNote]      = useState('');
  const [saving,    setSaving]    = useState(false);
  const [errors,    setErrors]    = useState({});

  const handleSubmit = async () => {
    const newErrors = {};
    if (!reference && method !== 'cheque') newErrors.reference = 'Numéro de référence requis';
    if (Object.keys(newErrors).length) { setErrors(newErrors); return; }

    setSaving(true);
    try {
      await axiosClient.post('/upgrade-request', {
        plan_id:   plan.id,
        method,
        reference,
        phone,
        amount:    plan.price,
        note,
      });
      setStep(3);
      onSuccess?.();
    } catch (err) {
      const msg = err.response?.data?.message;
      toast.error(msg ?? 'Erreur lors de l\'envoi');

    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal modal-open">
      <div className="modal-box max-w-lg">

        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-lg">
            {step === 3 ? '✅ Demande envoyée' : `Upgrader vers ${plan.name}`}
          </h3>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-circle">
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>

        {/* ── Step 1 — Choisir méthode ─────────────────────────────────── */}
        {step === 1 && (
          <div className="space-y-3">
            <p className="text-sm text-base-content/60 mb-4">
              Montant à payer :{' '}
              <span className="font-bold text-base-content text-lg">
                {plan.price.toLocaleString()} Ar/mois
              </span>
            </p>

            <p className="font-semibold text-sm mb-3">Choisissez votre méthode de paiement :</p>

            {Object.entries(METHOD_INFO).map(([key, info]) => (
              <button key={key}
                onClick={() => { setMethod(key); setStep(2); }}
                className="w-full flex items-center gap-4 p-4 rounded-xl border border-base-200
                  hover:border-primary hover:bg-primary/5 transition-all text-left">
                <span className="text-2xl">{info.icon}</span>
                <div>
                  <p className="font-semibold">{info.label}</p>
                  <p className="text-xs text-base-coantent/50">{info.hint}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* ── Step 2 — Détails transaction ─────────────────────────────── */}
        {step === 2 && (
          <div className="space-y-4">
            {/* Instructions */}
            <div className="bg-primary/10 border border-primary/20 rounded-xl p-4">
              <p className="text-sm font-semibold text-primary mb-1">
                {METHOD_INFO[method].icon} {METHOD_INFO[method].label}
              </p>
              <p className="text-sm text-base-content/70">{METHOD_INFO[method].hint}</p>
              <p className="text-sm font-bold text-base-content mt-2">
                Montant exact : {plan.price.toLocaleString()} Ar
              </p>
            </div>

            {/* Référence transaction */}
            {method !== 'cheque' && (
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text font-semibold text-sm">
                    Numéro de référence / transaction *
                  </span>
                </label>
                <input type="text"
                  className={`input input-bordered ${errors.reference ? 'input-error' : ''}`}
                  placeholder="Ex: 1234567890"
                  value={reference}
                  onChange={e => { setReference(e.target.value); setErrors({}); }} />
                {errors.reference && (
                  <p className="text-error text-xs mt-1">{errors.reference}</p>
                )}
              </div>
            )}

            {/* Téléphone */}
            {(method === 'mvola' || method === 'orange') && (
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text font-semibold text-sm">
                    Numéro qui a envoyé
                  </span>
                </label>
                <input type="text"
                  className="input input-bordered"
                  placeholder="Ex: 034 12 345 67"
                  value={phone}
                  onChange={e => setPhone(e.target.value)} />
              </div>
            )}

            {/* Note optionnelle */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Note (optionnel)</span>
              </label>
              <textarea className="textarea textarea-bordered" rows={2}
                placeholder="Informations supplémentaires..."
                value={note} onChange={e => setNote(e.target.value)} />
            </div>

            <div className="bg-warning/10 border border-warning/20 rounded-xl p-3">
              <p className="text-xs text-warning font-semibold flex items-center gap-1">
                <ClockIcon className="h-3.5 w-3.5" />
                Validation sous 24h ouvrables par notre équipe
              </p>
            </div>

            <div className="flex gap-2 pt-2">
              <button onClick={() => setStep(1)} className="btn btn-ghost flex-1">
                ← Retour
              </button>
              <button onClick={handleSubmit} disabled={saving} className="btn btn-primary flex-1">
                {saving
                  ? <span className="loading loading-spinner loading-xs" />
                  : <><CheckCircleIcon className="h-4 w-4" /> Envoyer la demande</>
                }
              </button>
            </div>
          </div>
        )}

        {/* ── Step 3 — Succès ───────────────────────────────────────────── */}
        {step === 3 && (
          <div className="text-center space-y-4 py-4">
            <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto">
              <CheckCircleIcon className="h-8 w-8 text-success" />
            </div>
            <div>
              <p className="font-bold text-lg">Demande reçue !</p>
              <p className="text-sm text-base-content/60 mt-1">
                Notre équipe vérifiera votre paiement et activera le plan{' '}
                <span className="font-semibold text-primary">{plan.name}</span>{' '}
                sous 24h ouvrables.
              </p>
            </div>
            <div className="bg-base-200/50 rounded-xl p-4 text-left space-y-1">
              <p className="text-xs text-base-content/50">Récapitulatif</p>
              <p className="text-sm"><span className="text-base-content/60">Plan :</span> <span className="font-semibold">{plan.name}</span></p>
              <p className="text-sm"><span className="text-base-content/60">Méthode :</span> <span className="font-semibold">{METHOD_INFO[method]?.label}</span></p>
              <p className="text-sm"><span className="text-base-content/60">Référence :</span> <span className="font-semibold">{reference || '—'}</span></p>
              <p className="text-sm"><span className="text-base-content/60">Montant :</span> <span className="font-semibold text-success">{plan.price.toLocaleString()} Ar</span></p>
            </div>
            <button onClick={onClose} className="btn btn-primary w-full">Fermer</button>
          </div>
        )}
      </div>
      <div className="modal-backdrop" onClick={step === 3 ? onClose : undefined} />
    </div>
  );
}
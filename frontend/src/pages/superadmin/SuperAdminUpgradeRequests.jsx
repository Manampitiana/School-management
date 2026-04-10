// ── src/pages/superadmin/SuperAdminUpgradeRequests.jsx ────────────────────────

import { useEffect, useState } from 'react';
import {
  CheckCircleIcon, XCircleIcon, ClockIcon,
  BanknotesIcon, DevicePhoneMobileIcon,
} from '@heroicons/react/24/outline';
import axiosClient from '../../services/axios';
import toast from 'react-hot-toast';

const METHOD_LABELS = {
  mvola:    { label: 'MVola',    icon: '📱', color: 'badge-error'   },
  orange:   { label: 'Orange',   icon: '🟠', color: 'badge-warning' },
  virement: { label: 'Virement', icon: '🏦', color: 'badge-info'    },
  cheque:   { label: 'Chèque',   icon: '📄', color: 'badge-ghost'   },
};

const STATUS_MAP = {
  pending:  { label: 'En attente', cls: 'badge-warning', icon: <ClockIcon className="h-3 w-3" />        },
  approved: { label: 'Approuvé',   cls: 'badge-success', icon: <CheckCircleIcon className="h-3 w-3" /> },
  rejected: { label: 'Rejeté',     cls: 'badge-error',   icon: <XCircleIcon className="h-3 w-3" />     },
};

function ActionModal({ req, action, onClose, onDone }) {
  const [note,   setNote]   = useState('');
  const [saving, setSaving] = useState(false);

  const handleConfirm = async () => {
    setSaving(true);
    try {
      await axiosClient.post(`/superadmin/upgrade-requests/${req.id}/${action}`, { admin_note: note });
      toast.success(action === 'approve' ? `Plan activé pour ${req.school_name}` : 'Demande rejetée');
      onDone();
    } catch { toast.error('Erreur'); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal modal-open">
      <div className="modal-box max-w-md">
        <h3 className={`font-bold text-lg mb-3 ${action === 'approve' ? 'text-success' : 'text-error'}`}>
          {action === 'approve' ? '✅ Approuver la demande' : '❌ Rejeter la demande'}
        </h3>

        {/* Récap */}
        <div className="bg-base-200/50 rounded-xl p-4 mb-4 space-y-1.5 text-sm">
          <p><span className="text-base-content/50">École :</span> <span className="font-semibold">{req.school_name}</span></p>
          <p><span className="text-base-content/50">Plan :</span> <span className="font-semibold text-primary">{req.plan}</span></p>
          <p><span className="text-base-content/50">Méthode :</span> {METHOD_LABELS[req.method]?.icon} {METHOD_LABELS[req.method]?.label}</p>
          <p><span className="text-base-content/50">Référence :</span> <span className="font-mono">{req.reference ?? '—'}</span></p>
          <p><span className="text-base-content/50">Montant :</span> <span className="font-bold text-success">{Number(req.amount).toLocaleString()} Ar</span></p>
          {req.note && <p><span className="text-base-content/50">Note admin :</span> {req.note}</p>}
        </div>

        <div className="form-control mb-4">
          <label className="label py-1">
            <span className="label-text font-semibold text-sm">
              Message pour l'école (optionnel)
            </span>
          </label>
          <textarea className="textarea textarea-bordered" rows={2}
            placeholder={action === 'approve' ? 'Ex: Plan activé, merci !' : 'Ex: Référence introuvable, veuillez renvoyer.'}
            value={note} onChange={e => setNote(e.target.value)} />
        </div>

        <div className="modal-action">
          <button onClick={onClose} className="btn btn-ghost">Annuler</button>
          <button onClick={handleConfirm} disabled={saving}
            className={`btn gap-2 ${action === 'approve' ? 'btn-success' : 'btn-error'}`}>
            {saving
              ? <span className="loading loading-spinner loading-xs" />
              : action === 'approve' ? <><CheckCircleIcon className="h-4 w-4" /> Approuver</> : <><XCircleIcon className="h-4 w-4" /> Rejeter</>
            }
          </button>
        </div>
      </div>
      <div className="modal-backdrop" onClick={onClose} />
    </div>
  );
}

export default function SuperAdminUpgradeRequests() {
  const [requests, setRequests] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState('pending');
  const [modal,    setModal]    = useState(null); // { req, action }

  const fetchRequests = () => {
    setLoading(true);
    axiosClient.get(`/superadmin/upgrade-requests?status=${filter}`)
      .then(({ data }) => setRequests(data.data ?? data))
      .catch(() => toast.error('Erreur chargement'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchRequests(); }, [filter]);

  const pendingCount = requests.filter(r => r.status === 'pending').length;

  return (
    <div className="p-4 lg:p-6 space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <BanknotesIcon className="h-6 w-6 text-success" />
            Demandes d'upgrade
            {pendingCount > 0 && (
              <span className="badge badge-warning badge-sm">{pendingCount} en attente</span>
            )}
          </h1>
          <p className="text-sm text-base-content/50">Validez les paiements des écoles</p>
        </div>
      </div>

      {/* Filtres */}
      <div className="tabs tabs-boxed bg-base-200 w-fit">
        {['pending', 'approved', 'rejected'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`tab ${filter === s ? 'tab-active' : ''}`}>
            {STATUS_MAP[s].label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="card bg-base-100 border border-base-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16">
            <span className="loading loading-spinner loading-lg text-primary" />
          </div>
        ) : requests.length === 0 ? (
          <div className="text-center py-16 text-base-content/40">
            <ClockIcon className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>Aucune demande {filter === 'pending' ? 'en attente' : filter === 'approved' ? 'approuvée' : 'rejetée'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead className="bg-base-200/50 text-xs text-base-content/50">
                <tr>
                  <th>École</th>
                  <th>Plan demandé</th>
                  <th>Méthode</th>
                  <th>Référence</th>
                  <th>Montant</th>
                  <th>Date</th>
                  <th>Statut</th>
                  {filter === 'pending' && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {requests.map(req => {
                  const m = METHOD_LABELS[req.method] ?? {};
                  const s = STATUS_MAP[req.status] ?? {};
                  return (
                    <tr key={req.id} className="hover">
                      <td>
                        <p className="font-semibold text-sm">{req.school_name ?? '—'}</p>
                        <p className="text-xs text-base-content/40">{req.admin_email}</p>
                      </td>
                      <td>
                        <span className="badge badge-primary badge-sm">{req.plan}</span>
                        <p className="text-xs text-base-content/40 mt-0.5">{Number(req.plan_price).toLocaleString()} Ar/mois</p>
                      </td>
                      <td>
                        <span className={`badge badge-sm ${m.color}`}>
                          {m.icon} {m.label}
                        </span>
                        {req.phone && <p className="text-xs text-base-content/40 mt-0.5">{req.phone}</p>}
                      </td>
                      <td>
                        <span className="font-mono text-sm">{req.reference ?? '—'}</span>
                      </td>
                      <td>
                        <span className="font-bold text-success">{Number(req.amount).toLocaleString()} Ar</span>
                      </td>
                      <td className="text-xs text-base-content/50">{req.created_at}</td>
                      <td>
                        <span className={`badge badge-sm gap-1 ${s.cls}`}>
                          {s.icon} {s.label}
                        </span>
                        {req.admin_note && (
                          <p className="text-xs text-base-content/40 mt-0.5 max-w-xs truncate">{req.admin_note}</p>
                        )}
                      </td>
                      {filter === 'pending' && (
                        <td>
                          <div className="flex gap-1">
                            <button
                              onClick={() => setModal({ req, action: 'approve' })}
                              className="btn btn-success btn-xs gap-1">
                              <CheckCircleIcon className="h-3.5 w-3.5" /> OK
                            </button>
                            <button
                              onClick={() => setModal({ req, action: 'reject' })}
                              className="btn btn-error btn-xs gap-1">
                              <XCircleIcon className="h-3.5 w-3.5" /> ✗
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Action Modal */}
      {modal && (
        <ActionModal
          req={modal.req}
          action={modal.action}
          onClose={() => setModal(null)}
          onDone={() => { setModal(null); fetchRequests(); }}
        />
      )}
    </div>
  );
}
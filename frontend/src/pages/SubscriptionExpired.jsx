// ── src/pages/SubscriptionExpired.jsx ────────────────────────────────────────

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ExclamationTriangleIcon, SparklesIcon,
  ArrowRightOnRectangleIcon, CheckCircleIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { useStateContext } from '../contexts/ContextProvider';
import UpgradeModal from '../components/admin/UpgradeModal';
import axiosClient from '../services/axios';

const METHOD_INFO = {
  mvola:    { label: 'MVola',    icon: '📱', hint: 'Envoyez au : 034 XX XXX XX' },
  orange:   { label: 'Orange Money', icon: '🟠', hint: 'Envoyez au : 032 XX XXX XX' },
  virement: { label: 'Virement', icon: '🏦', hint: 'BFV-SG · Compte: 00040 12345' },
};

export default function SubscriptionExpired() {
  const { currentUser, logout } = useStateContext();
  const navigate = useNavigate();

  const [plans,        setPlans]        = useState([]);
  const [upgradeModal, setUpgradeModal] = useState(null);
  const [subStatus,    setSubStatus]    = useState(null);
  const [loading,      setLoading]      = useState(true);

  useEffect(() => {
    // Fetch plans + subscription status
    Promise.all([
      axiosClient.get('/plans'),
      axiosClient.get('/subscription').catch(() => ({ data: null })),
      axiosClient.get('/upgrade-request/status').catch(() => ({ data: null })),
    ]).then(([{ data: plansData }, { data: subData }, { data: reqData }]) => {
      setPlans(plansData.data ?? plansData);
      setSubStatus({ sub: subData, request: reqData });
    }).finally(() => setLoading(false));
  }, []);

  const handleLogout = async () => {
    try { await axiosClient.post('/logout'); } catch {}
    logout();
    navigate('/');
  };

  const payingPlans = plans.filter(p => !p.is_free && !p.is_contact);
  const hasPendingRequest = subStatus?.request?.status === 'pending';

  return (
    <div className="min-h-screen bg-base-200 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full space-y-5">

        {/* Header */}
        <div className="card bg-base-100 border border-error/20 shadow-sm">
          <div className="card-body p-6 text-center">
            <div className="w-16 h-16 bg-error/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <ExclamationTriangleIcon className="h-8 w-8 text-error" />
            </div>
            <h1 className="text-2xl font-extrabold text-base-content">
              {subStatus?.sub?.status === 'suspended'
                ? 'Compte suspendu'
                : 'Période d\'essai expirée'}
            </h1>
            <p className="text-base-content/60 mt-2">
              {subStatus?.sub?.status === 'suspended'
                ? 'Votre compte a été suspendu. Contactez le support.'
                : `Votre essai gratuit de 30 jours est terminé. Pour continuer à utiliser ${currentUser?.school_name ?? 'votre école'}, souscrivez à un plan.`
              }
            </p>
          </div>
        </div>

        {/* Demande en attente */}
        {hasPendingRequest && (
          <div className="alert alert-info">
            <CheckCircleIcon className="h-5 w-5" />
            <div>
              <p className="font-semibold">Demande en cours de validation</p>
              <p className="text-sm">Votre paiement est en attente de validation par notre équipe. Délai : 24h ouvrables.</p>
            </div>
          </div>
        )}

        {/* Plans */}
        {!hasPendingRequest && !loading && (
          <div className="space-y-3">
            <h2 className="font-extrabold text-center flex items-center justify-center gap-2">
              <SparklesIcon className="h-5 w-5 text-primary" />
              Choisissez votre plan
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {payingPlans.map(plan => {
                const features = typeof plan.features === 'string'
                  ? JSON.parse(plan.features) : (plan.features ?? []);
                return (
                  <div key={plan.id}
                    className={`card border shadow-sm ${
                      plan.highlighted
                        ? 'bg-primary/5 border-primary'
                        : 'bg-base-100 border-base-200'
                    }`}>
                    <div className="card-body p-5">
                      {plan.highlighted && (
                        <span className="badge badge-primary badge-sm self-start mb-1">Recommandé</span>
                      )}
                      <h3 className="font-extrabold text-lg">{plan.name}</h3>
                      <div className="my-2">
                        <span className="text-3xl font-extrabold text-primary">
                          {Number(plan.price).toLocaleString()} Ar
                        </span>
                        <span className="text-sm text-base-content/50 ml-1">/{plan.period}</span>
                      </div>

                      <ul className="space-y-1 mb-4">
                        {features.slice(0, 4).map((f, i) => (
                          <li key={i} className="flex items-center gap-1.5 text-xs text-base-content/70">
                            <CheckCircleIcon className="h-3.5 w-3.5 text-success shrink-0" />
                            {f}
                          </li>
                        ))}
                      </ul>

                      <button
                        onClick={() => setUpgradeModal(plan)}
                        className={`btn w-full gap-2 ${plan.highlighted ? 'btn-primary' : 'btn-outline btn-primary'}`}>
                        Souscrire — {Number(plan.price).toLocaleString()} Ar/mois
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Méthodes paiement acceptées */}
            <div className="card bg-base-100 border border-base-200 shadow-sm">
              <div className="card-body p-4">
                <p className="text-sm font-semibold text-center mb-3 text-base-content/60">
                  Méthodes de paiement acceptées
                </p>
                <div className="flex justify-center gap-6">
                  {Object.entries(METHOD_INFO).map(([key, info]) => (
                    <div key={key} className="text-center">
                      <div className="text-2xl mb-1">{info.icon}</div>
                      <p className="text-xs font-semibold">{info.label}</p>
                      <p className="text-xs text-base-content/40">{info.hint}</p>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-center text-base-content/40 mt-3">
                  Validation manuelle sous 24h ouvrables
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Logout */}
        <div className="text-center">
          <button onClick={handleLogout}
            className="btn btn-ghost gap-2 text-base-content/50">
            <ArrowRightOnRectangleIcon className="h-4 w-4" />
            Se déconnecter
          </button>
        </div>
      </div>

      {/* Upgrade Modal */}
      {upgradeModal && (
        <UpgradeModal
          plan={upgradeModal}
          onClose={() => setUpgradeModal(null)}
          onSuccess={() => {
            setUpgradeModal(null);
            toast.success('Demande envoyée ! Validation sous 24h.');
            // Refresh status
            axiosClient.get('/upgrade-request/status')
              .then(({ data }) => setSubStatus(s => ({ ...s, request: data })));
          }}
        />
      )}
    </div>
  );
}
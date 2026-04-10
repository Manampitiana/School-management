// ── Fiovana ao amin'ny PricingSection.jsx ─────────────────────────────────────
// Ampio import UpgradeModal + ovana ny handleSubscribe

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircleIcon, SparklesIcon } from '@heroicons/react/24/outline';
import axiosClient from '../services/axios';
import { useStateContext } from '../contexts/ContextProvider';
import toast from 'react-hot-toast';
import UpgradeModal from './admin/UpgradeModal';

function PricingCard({ plan, currentPlanId, onSubscribe, loading, delay = 0 }) {
  const isActive = currentPlanId === plan.id;
  const isHighlight = plan.highlighted;

  const priceDisplay = plan.is_free
    ? 'Gratuit'
    : plan.is_contact
      ? 'Sur devis'
      : new Intl.NumberFormat('fr-MG').format(plan.price) + ' Ar';

  return (
    <div className={`card border transition-all duration-500 hover:-translate-y-1 hover:shadow-xl
        ${isHighlight
        ? 'bg-primary text-primary-content border-primary shadow-lg shadow-primary/25 scale-105'
        : 'bg-base-100 border-base-200 shadow-sm'}`}
      style={{ transitionDelay: `${delay}ms` }}>
      <div className="card-body p-6 lg:p-8">
        {isHighlight && <span className="badge badge-secondary badge-sm font-bold mb-2 self-start">Populaire</span>}
        {isActive && <span className="badge badge-success badge-sm font-bold mb-2 self-start">Plan actuel</span>}

        <h3 className={`text-xl font-extrabold ${isHighlight ? 'text-primary-content' : 'text-base-content'}`}>
          {plan.name}
        </h3>

        <div className="my-4">
          <span className={`text-4xl font-extrabold ${isHighlight ? 'text-primary-content' : 'text-base-content'}`}>
            {priceDisplay}
          </span>
          {plan.period && (
            <span className={`text-sm ml-1 ${isHighlight ? 'text-primary-content/70' : 'text-base-content/50'}`}>
              /{plan.period}
            </span>
          )}
        </div>

        {(plan.max_students || plan.max_classes) && (
          <p className={`text-xs mb-3 ${isHighlight ? 'text-primary-content/60' : 'text-base-content/40'}`}>
            {plan.max_students && `Max ${plan.max_students} élèves`}
            {plan.max_students && plan.max_classes && ' · '}
            {plan.max_classes && `${plan.max_classes} classe(s)`}
          </p>
        )}

        <ul className="space-y-2 mb-6">
          {(plan.features ?? []).map((f, i) => (
            <li key={i} className={`flex items-center gap-2 text-sm
              ${isHighlight ? 'text-primary-content/90' : 'text-base-content/70'}`}>
              <CheckCircleIcon className={`h-4 w-4 shrink-0 ${isHighlight ? 'text-secondary' : 'text-success'}`} />
              {f}
            </li>
          ))}
        </ul>

        {isActive ? (
          <button disabled className="btn w-full rounded-xl btn-disabled opacity-60">Plan actuel</button>
        ) : plan.is_contact ? (
          <Link to="/contact" className={`btn w-full rounded-xl ${isHighlight ? 'btn-secondary' : 'btn-outline btn-primary'}`}>
            Nous contacter
          </Link>
        ) : (
          <button onClick={() => onSubscribe(plan)} disabled={loading}
            className={`btn w-full rounded-xl ${isHighlight ? 'btn-secondary' : 'btn-outline btn-primary'}`}>
            {loading
              ? <span className="loading loading-spinner loading-xs" />
              : plan.is_free ? 'Commencer gratuitement' : 'Essayer 30j gratuit'}
          </button>
        )}
      </div>
    </div>
  );
}


function PricingSkeletonCard({ isHighlighted = false }) {
  return (
    <div className={`card border transition-all duration-500 animate-pulse
      ${isHighlighted 
        ? 'bg-primary/30 border-primary shadow-lg scale-105' 
        : 'bg-base-100 border-base-200 shadow-sm'}`}>
      <div className="card-body p-6 lg:p-8 space-y-4">
        <div className={`h-6 rounded w-1/3 ${isHighlighted ? 'bg-primary-content/20' : 'bg-base-300'}`}></div>
        <div className={`h-10 rounded w-1/2 ${isHighlighted ? 'bg-primary-content/20' : 'bg-base-300'}`}></div>
        <div className={`h-4 rounded w-2/3 ${isHighlighted ? 'bg-primary-content/20' : 'bg-base-300'}`}></div>
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`h-4 w-4 rounded-full ${isHighlighted ? 'bg-primary-content/20' : 'bg-base-300'}`}></div>
              <div className={`h-4 rounded w-5/6 ${isHighlighted ? 'bg-primary-content/20' : 'bg-base-300'}`}></div>
            </div>
          ))}
        </div>
        <div className={`h-12 rounded-xl w-full ${isHighlighted ? 'bg-secondary/50' : 'bg-base-300'}`}></div>
      </div>
    </div>
  );
}

export default function PricingSection() {
  const { currentUser } = useStateContext();
  const navigate = useNavigate();

  const [plans, setPlans] = useState([]);
  const [currentPlanId, setCurrentPlanId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [upgradeModal, setUpgradeModal] = useState(null); // plan object

  useEffect(() => {
    axiosClient.get('/plans')
      .then(({ data }) => setPlans(data.data ?? data))
      .catch(() => { })
      .finally(() => setLoadingPlans(false));
  }, []);

  useEffect(() => {
    if (!currentUser || currentUser.role !== 'admin') return;
    axiosClient.get('/subscription')
      .then(({ data }) => { if (data.plan?.id) setCurrentPlanId(data.plan.id); })
      .catch(() => { });
  }, [currentUser]);

  const handleSubscribe = (plan) => {
    // Visitor → register
    if (!currentUser) {
      sessionStorage.setItem('selectedPlan', JSON.stringify(plan));
      navigate(`/register?plan=${plan.slug}`);
      return;
    }

    // Non-admin → register
    if (currentUser.role !== 'admin') {
      navigate(`/register?plan=${plan.slug}`);
      return;
    }

    // Plan gratuit → subscribe direct
    if (plan.is_free) {
      setLoading(true);
      axiosClient.post('/subscribe', { plan_id: plan.id })
        .then(({ data }) => { toast.success(data.message); setCurrentPlanId(plan.id); })
        .catch(() => toast.error('Erreur'))
        .finally(() => setLoading(false));
      return;
    }

    // Plan payant → ouvrir modal upgrade
    setUpgradeModal(plan);
  };

  return (
    <section id="tarifs" className="py-20 lg:py-32 bg-base-100">
      <div className="container mx-auto px-4 lg:px-8">

        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-block bg-success/15 text-success text-sm font-semibold rounded-full px-4 py-1.5 mb-4 tracking-wide uppercase">
            Tarifs
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-base-content mb-4">
            Un prix <span className="text-primary">transparent</span>
          </h2>
          <p className="text-lg text-base-content/60">Sans surprise, sans engagement.</p>
          <div className="inline-flex items-center gap-2 bg-success/10 border border-success/20 rounded-full px-4 py-1.5 mt-4 text-sm text-success font-medium">
            <SparklesIcon className="h-4 w-4" />
            30 jours d'essai gratuit — aucune carte requise
          </div>
        </div>

        {loadingPlans ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto">
            {[1, 2, 3].map((i) => (
              <PricingSkeletonCard key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto items-center">
            {plans.map((plan, i) => (
              <PricingCard key={plan.id}
                plan={{ ...plan, features: typeof plan.features === 'string' ? JSON.parse(plan.features) : plan.features }}
                currentPlanId={currentPlanId}
                onSubscribe={handleSubscribe}
                loading={loading}
                delay={i * 100}
              />
            ))}
          </div>
        )}

        <p className="text-center text-sm text-base-content/40 mt-8">
          Tous les prix sont en Ariary Malgache (MGA). TVA non applicable.
        </p>
      </div>

      {/* ── Upgrade Modal ───────────────────────────────────────────────── */}
      {upgradeModal && (
        <UpgradeModal
          plan={upgradeModal}
          onClose={() => setUpgradeModal(null)}
          onSuccess={() => setUpgradeModal(null)}
        />
      )}
    </section>
  );
}
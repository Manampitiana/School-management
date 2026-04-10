// ── src/components/SubscriptionGuard.jsx ─────────────────────────────────────
// Wrapper component — misakana admin tsy mandoa

import { useEffect, useState } from 'react';
import { useStateContext } from '../contexts/ContextProvider';
import { useNavigate, useLocation } from 'react-router-dom';
import axiosClient from '../services/axios';

// Routes tsy mila subscription check
const EXEMPT_PATHS = [
  '/superadmin',
  '/login',
  '/register',
  '/',
  '/subscription-expired',
];

export default function SubscriptionGuard({ children }) {
  const { currentUser, userToken } = useStateContext();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    // Tsy logged in → tsy mila check
    if (!userToken || !currentUser) { setChecked(true); return; }

    // Superadmin → libre foana
    if (currentUser.role === 'superadmin') { setChecked(true); return; }

    // Tsy admin → tsy mila check (admin no responsible)
    if (currentUser.role !== 'admin') { setChecked(true); return; }

    // Exempt paths
    const isExempt = EXEMPT_PATHS.some(p => location.pathname.startsWith(p));
    if (isExempt) { setChecked(true); return; }

    // Check subscription
    axiosClient.get('/subscription')
      .then(({ data }) => {
        const sub = data?.subscription;
        if (!sub) {
          navigate('/subscription-expired', { replace: true });
          return;
        }

        const now = new Date();
        const trialEnd = sub.trial_ends_at ? new Date(sub.trial_ends_at) : null;

        const isExpired =
          sub.status === 'expired' ||
          sub.status === 'cancelled' ||
          sub.status === 'suspended' ||
          (sub.status === 'trial' && trialEnd && now > trialEnd);

        if (isExpired) {
          navigate('/subscription-expired', { replace: true });
        }
      })
      .catch(() => {
        // Tsy misy subscription → expired
        navigate('/subscription-expired', { replace: true });
      })
      .finally(() => setChecked(true));

  }, [userToken, currentUser, location.pathname]);

  if (!checked) return (
    <div className="min-h-screen flex items-center justify-center">
      <span className="loading loading-spinner loading-lg text-primary" />
    </div>
  );

  return children;
}
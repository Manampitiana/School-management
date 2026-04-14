// src/pages/VerifyEmail.jsx
import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axiosClient from '../services/axios';
import toast from 'react-hot-toast';
import { useStateContext } from '../contexts/ContextProvider';

export default function VerifyEmail() {
  const { setCurrentUser, setUserToken } = useStateContext();
  const location = useLocation();
  const navigate = useNavigate();

  const userId = location.state?.user_id;
  const email  = location.state?.email;

  const [code, setCode]         = useState(['', '', '', '', '', '']);
  const [loading, setLoading]   = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const inputs = useRef([]);

  // ── Countdown resend ──────────────────────────────────────────────────
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  // ── Redirect raha tsy misy user_id ───────────────────────────────────
  useEffect(() => {
    if (!userId) navigate('/register');
  }, [userId]);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return; // digits ihany
    const newCode = [...code];
    newCode[index] = value.slice(-1); // char iray ihany
    setCode(newCode);
    // Auto-focus next
    if (value && index < 5) inputs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setCode(pasted.split(''));
      inputs.current[5]?.focus();
    }
  };

  const handleVerify = async () => {
    const fullCode = code.join('');
    if (fullCode.length < 6) {
      toast.error('Entrez les 6 chiffres.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await axiosClient.post('/verify-email', {
        user_id: userId,
        code: fullCode,
      });
      setCurrentUser(data.user);
      setUserToken(data.token);
      toast.success(data.message);
      navigate('/admin');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Code incorrect.');
      setCode(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setResending(true);
    try {
      const { data } = await axiosClient.post('/resend-code', { user_id: userId });
      toast.success(data.message);
      setCountdown(60);
      setCode(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    } catch {
      toast.error("Échec de l'envoi.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-base-100 to-base-200 px-4">
      <div className="card bg-base-100 shadow-xl w-full max-w-md">
        <div className="card-body p-8 text-center">

          {/* Icon */}
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mx-auto mb-4">
            <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>

          <h2 className="text-2xl font-bold mb-1">Vérifiez votre email</h2>
          <p className="text-base-content/60 text-sm mb-6">
            Code envoyé à <strong>{email}</strong>.<br />
            Valable pendant <strong>10 minutes</strong>.
          </p>

          {/* ── Code inputs ── */}
          <div className="flex justify-center gap-2 mb-6" onPaste={handlePaste}>
            {code.map((digit, i) => (
              <input
                key={i}
                ref={el => inputs.current[i] = el}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={e => handleChange(i, e.target.value)}
                onKeyDown={e => handleKeyDown(i, e)}
                className={`w-12 h-14 text-center text-2xl font-bold border-2 rounded-xl
                  focus:outline-none focus:border-primary transition-all
                  ${digit ? 'border-primary bg-primary/5' : 'border-base-300 bg-base-100'}`}
              />
            ))}
          </div>

          {/* ── Verify button ── */}
          <button
            onClick={handleVerify}
            disabled={loading || code.join('').length < 6}
            className="btn btn-primary w-full mb-3"
          >
            {loading
              ? <><span className="loading loading-spinner loading-sm" />Vérification...</>
              : 'Confirmer le code'
            }
          </button>

          {/* ── Resend ── */}
          <button
            onClick={handleResend}
            disabled={countdown > 0 || resending}
            className="btn btn-ghost btn-sm w-full"
          >
            {resending ? (
              <><span className="loading loading-spinner loading-xs" />Envoi...</>
            ) : countdown > 0 ? (
              `Renvoyer le code (${countdown}s)`
            ) : (
              'Renvoyer le code'
            )}
          </button>

        </div>
      </div>
    </div>
  );
}
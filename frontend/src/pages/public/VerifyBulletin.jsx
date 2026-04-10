import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axiosClient from '../../services/axios';
import {
  ShieldCheckIcon, XCircleIcon, AcademicCapIcon,
  CalendarDaysIcon, TrophyIcon, UserIcon,
  FingerPrintIcon,
} from '@heroicons/react/24/outline';

const TERM_LABEL = { T1:'1er Trimestre', T2:'2ème Trimestre', T3:'3ème Trimestre' };

const APPREC = {
  'Excellent':   { cls: 'badge-success',   bg: 'bg-success/10 text-success' },
  'Très bien':   { cls: 'badge-info',      bg: 'bg-info/10 text-info'       },
  'Bien':        { cls: 'badge-primary',   bg: 'bg-primary/10 text-primary' },
  'Assez bien':  { cls: 'badge-secondary', bg: 'bg-secondary/10 text-secondary' },
  'Passable':    { cls: 'badge-warning',   bg: 'bg-warning/10 text-warning' },
  'Insuffisant': { cls: 'badge-error',     bg: 'bg-error/10 text-error'     },
};

// ── Animated shield icon ───────────────────────────────────────────────────────
function ShieldAnim({ valid }) {
  return (
    <div className={`relative flex items-center justify-center w-24 h-24 mx-auto mb-6`}>
      {/* Pulse rings */}
      {valid && <>
        <span className="absolute inline-flex h-full w-full rounded-full bg-success/20 animate-ping" style={{ animationDuration:'2s' }} />
        <span className="absolute inline-flex h-20 w-20 rounded-full bg-success/10 animate-ping" style={{ animationDuration:'2.5s', animationDelay:'0.3s' }} />
      </>}
      <div className={`relative z-10 w-20 h-20 rounded-2xl flex items-center justify-center shadow-lg
        ${valid
          ? 'bg-gradient-to-br from-success to-success/70 shadow-success/30'
          : 'bg-gradient-to-br from-error to-error/70 shadow-error/30'
        }`}>
        {valid
          ? <ShieldCheckIcon className="h-10 w-10 text-white" strokeWidth={1.5} />
          : <XCircleIcon     className="h-10 w-10 text-white" strokeWidth={1.5} />
        }
      </div>
    </div>
  );
}

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, colorClass }) {
  return (
    <div className={`rounded-2xl p-4 border border-base-200 bg-base-100 shadow-sm flex items-center gap-3`}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${colorClass}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-base-content/40 font-medium uppercase tracking-wide">{label}</p>
        <p className="font-extrabold text-base leading-tight truncate">{value}</p>
        {sub && <p className="text-xs text-base-content/40 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

// ── Loading screen ─────────────────────────────────────────────────────────────
function LoadingScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-base-200 gap-5">
      <div className="relative w-20 h-20">
        <span className="absolute inset-0 rounded-2xl bg-primary/20 animate-ping" style={{ animationDuration:'1.5s' }} />
        <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/20">
          <FingerPrintIcon className="h-9 w-9 text-white animate-pulse" />
        </div>
      </div>
      <div className="text-center">
        <p className="font-bold text-base-content">Vérification cryptographique</p>
        <p className="text-sm text-base-content/40 mt-1">Authentification du document en cours...</p>
      </div>
      <div className="flex gap-1.5">
        {[0,1,2].map(i => (
          <div key={i} className="w-2 h-2 rounded-full bg-primary animate-bounce"
            style={{ animationDelay:`${i * 0.15}s` }} />
        ))}
      </div>
    </div>
  );
}

// ── Invalid screen ─────────────────────────────────────────────────────────────
function InvalidScreen({ message, hash }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-base-200 p-4">
      <div className="w-full max-w-sm">
        <div className="card bg-base-100 shadow-2xl border-2 border-error/30">
          <div className="card-body items-center text-center gap-5 py-10">
            <ShieldAnim valid={false} />

            <div>
              <h1 className="text-2xl font-extrabold text-error tracking-tight">Document Invalide</h1>
              <p className="text-base-content/50 text-sm mt-2 leading-relaxed">{message}</p>
            </div>

            <div className="w-full bg-error/5 border border-error/10 rounded-2xl p-4 text-left">
              <p className="text-xs font-bold text-error/70 uppercase tracking-wide mb-2">Ce document peut être :</p>
              <ul className="space-y-1.5 text-xs text-base-content/50">
                {['Falsifié ou modifié après émission', 'Non certifié par l\'établissement', 'Signature expirée ou révoquée'].map(t => (
                  <li key={t} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-error/40 shrink-0" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>

            <div className="w-full bg-base-200 rounded-xl px-3 py-2">
              <p className="text-xs text-base-content/30 font-medium mb-1">Hash reçu</p>
              <p className="text-xs font-mono text-base-content/40 break-all">{hash?.slice(0, 40)}...</p>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-base-content/30 mt-4">
          Contactez l'établissement si vous pensez qu'il s'agit d'une erreur
        </p>
      </div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function VerifyBulletin() {
  const { hash }  = useParams();
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hash) return;
    axiosClient.get(`/verify-bulletin/${hash}`)
      .then(({ data }) => setResult({ ...data, valid: true }))
      .catch(err => setResult({
        valid: false,
        message: err.response?.data?.message || 'Bulletin introuvable ou signature invalide',
      }))
      .finally(() => setLoading(false));
  }, [hash]);

  if (loading) return <LoadingScreen />;
  if (!result?.valid) return <InvalidScreen message={result?.message} hash={hash} />;

  const apprec = APPREC[result.appreciation];

  return (
    <div className="min-h-screen bg-base-200 flex flex-col items-center justify-center p-4 py-10">
      <div className="w-full max-w-sm space-y-3">

        {/* ── Card principale ─────────────────────────────────────────── */}
        <div className="card bg-base-100 shadow-2xl border border-base-300 overflow-hidden">

          {/* Header gradient */}
          <div className="bg-gradient-to-br from-success via-success/80 to-emerald-600 px-6 pt-8 pb-10 text-center relative overflow-hidden">
            {/* Decorative circles */}
            <div className="absolute -top-6 -right-6 w-28 h-28 rounded-full bg-white/5" />
            <div className="absolute -bottom-8 -left-8 w-36 h-36 rounded-full bg-white/5" />

            <ShieldAnim valid={true} />

            <h1 className="text-xl font-extrabold text-white tracking-tight">Document Authentique</h1>
            <p className="text-success-content/70 text-sm mt-1.5 leading-relaxed">
              Ce bulletin a été certifié et signé<br/>cryptographiquement par l'établissement
            </p>

            {/* Badge trimestre */}
            <div className="inline-flex items-center gap-1.5 mt-4 px-3 py-1.5 bg-white/15 backdrop-blur-sm rounded-full border border-white/20">
              <CalendarDaysIcon className="h-3.5 w-3.5 text-white/80" />
              <span className="text-xs font-semibold text-white">
                {result.academic_year} · {TERM_LABEL[result.term] ?? result.term}
              </span>
            </div>
          </div>

          {/* Negative margin overlap */}
          <div className="px-5 -mt-5 relative z-10">
            {/* Élève card */}
            <div className="bg-base-100 border border-base-200 rounded-2xl shadow-md p-4 flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <UserIcon className="h-6 w-6 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="font-extrabold text-base leading-tight truncate">{result.student}</p>
                <p className="text-xs text-base-content/40 font-mono mt-0.5">{result.matricule}</p>
              </div>
              {/* Appréciation badge */}
              {result.appreciation && (
                <div className="ml-auto shrink-0">
                  <span className={`badge ${apprec?.cls ?? 'badge-ghost'} badge-sm font-bold`}>
                    {result.appreciation}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="px-5 pb-5 space-y-3">

            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <StatCard
                icon={AcademicCapIcon}
                label="Moyenne"
                value={`${result.general_avg?.toFixed(2)} / 20`}
                colorClass="bg-primary/10 text-primary"
              />
              <StatCard
                icon={TrophyIcon}
                label="Classement"
                value={result.rank ? `${result.rank}ème` : '—'}
                colorClass="bg-warning/10 text-warning"
              />
            </div>

            {/* Certifié par */}
            <div className="flex items-start gap-3 bg-success/5 border border-success/15 rounded-2xl px-4 py-3.5">
              <ShieldCheckIcon className="h-5 w-5 text-success shrink-0 mt-0.5" />
              <div className="text-sm min-w-0">
                <p className="text-base-content/50 text-xs font-medium uppercase tracking-wide mb-0.5">
                  Certifié par
                </p>
                <p className="font-bold text-success leading-tight">{result.validated_by}</p>
                {result.validated_at && (
                  <p className="text-xs text-base-content/40 mt-0.5">le {result.validated_at}</p>
                )}
              </div>
              <div className="ml-auto shrink-0">
                <span className="badge badge-success badge-sm gap-1 font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  Valide
                </span>
              </div>
            </div>

            {/* Hash */}
            <div className="bg-base-200/60 rounded-2xl px-4 py-3 border border-base-300">
              <div className="flex items-center gap-1.5 mb-2">
                <FingerPrintIcon className="h-3.5 w-3.5 text-base-content/30" />
                <p className="text-xs text-base-content/40 font-semibold uppercase tracking-wide">
                  Signature SHA-256
                </p>
              </div>
              <p className="text-xs font-mono text-base-content/50 break-all leading-relaxed">{hash}</p>
            </div>

          </div>
        </div>

        {/* Footer */}
        <div className="text-center space-y-1">
          <p className="text-xs text-base-content/30">
            Vérifié le {new Date().toLocaleDateString('fr-FR', { day:'numeric', month:'long', year:'numeric' })}
          </p>
          <p className="text-xs text-base-content/20">
            Système de certification cryptographique — Document officiel
          </p>
        </div>

      </div>
    </div>
  );
}
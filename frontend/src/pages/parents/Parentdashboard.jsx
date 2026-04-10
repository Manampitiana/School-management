
import { Link } from 'react-router-dom';
import {
  AcademicCapIcon, BanknotesIcon, CalendarDaysIcon,
  ExclamationTriangleIcon, CheckCircleIcon, ChevronRightIcon,
  ArrowPathIcon, UserCircleIcon,
} from '@heroicons/react/24/outline';
import { useStateContext } from '../../contexts/ContextProvider';
import { useEffect, useState } from 'react';
import axiosClient from '../../services/axios';

const fmt = n => new Intl.NumberFormat('fr-MG').format(n ?? 0);

function ScoreBadge({ score, max = 20 }) {
  const pct = (score / max) * 20;
  const cls = pct >= 12 ? 'badge-success' : pct >= 8 ? 'badge-warning' : 'badge-error';
  return <span className={`badge ${cls} badge-sm font-bold`}>{score}/{max}</span>;
}

export default function ParentDashboard() {
  const { currentUser } = useStateContext();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [active,  setActive]  = useState(0); // index enfant actif

  useEffect(() => {
    axiosClient.get('/parent/dashboard')
      .then(({ data }) => setData(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-96">
      <span className="loading loading-spinner loading-lg text-primary" />
    </div>
  );

  const children  = data?.children ?? [];
  const child     = children[active];
  const childId   = child?.id;

  // Notes de cet enfant
  const grades    = (data?.recent_grades ?? []).filter(g => g.student_id === childId);
  const absences  = (data?.recent_absences ?? []).filter(a => a.student_id === childId);
  const finance   = data?.finance?.[childId] ?? [];

  const totalDue  = finance.reduce((s, i) => s + parseFloat(i.amount ?? 0), 0);
  const totalPaid = finance.reduce((s, i) => s + i.payments?.reduce((ps, p) => ps + parseFloat(p.amount ?? 0), 0), 0);
  const pending   = finance.filter(i => (i.payments?.length ?? 0) === 0).length;

  return (
    <div className="px-10 py-8 space-y-6">

      {/* ── Header ───────────────────────────────────────────────────────── */}
      <div>
        <h1 className="text-2xl font-extrabold text-base-content">
          Bonjour, {currentUser?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-sm text-base-content/50">Suivi de vos enfants</p>
      </div>

      {/* ── Sélecteur enfant ─────────────────────────────────────────────── */}
      {children.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          {children.map((c, i) => (
            <button key={c.id} onClick={() => setActive(i)}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl border text-sm font-semibold transition-all
                ${active === i
                  ? 'bg-primary text-primary-content border-primary shadow-md'
                  : 'bg-base-100 border-base-200 hover:border-primary/30'}`}>
              <UserCircleIcon className="h-4 w-4" />
              {c.name}
            </button>
          ))}
        </div>
      )}

      {/* ── Infos enfant actif ───────────────────────────────────────────── */}
      {child && (
        <div className="card bg-gradient-to-br from-primary/10 to-secondary/5 border border-primary/20">
          <div className="card-body p-5 flex flex-row items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center text-xl font-extrabold text-primary">
              {child.name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <p className="font-extrabold text-lg text-base-content">{child.name}</p>
              <p className="text-sm text-base-content/60">{child.classe?.name ?? '—'} · {child.matricule}</p>
            </div>
          </div>
        </div>
      )}

      {/* ── KPI ──────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card bg-base-100 border border-base-200 shadow-sm p-4">
          <p className="text-xs text-base-content/40 font-semibold uppercase">Notes</p>
          <p className="text-2xl font-extrabold text-base-content mt-1">{grades.length}</p>
          <p className="text-xs text-base-content/40">évaluations</p>
        </div>
        <div className="card bg-base-100 border border-base-200 shadow-sm p-4">
          <p className="text-xs text-base-content/40 font-semibold uppercase">Absences</p>
          <p className="text-2xl font-extrabold text-warning mt-1">{absences.length}</p>
          <p className="text-xs text-base-content/40">{absences.filter(a => !a.justified).length} non justifiées</p>
        </div>
        <div className="card bg-base-100 border border-base-200 shadow-sm p-4">
          <p className="text-xs text-base-content/40 font-semibold uppercase">Payé</p>
          <p className="text-2xl font-extrabold text-success mt-1">{fmt(totalPaid)}</p>
          <p className="text-xs text-base-content/40">Ar</p>
        </div>
        <div className="card bg-base-100 border border-base-200 shadow-sm p-4">
          <p className="text-xs text-base-content/40 font-semibold uppercase">Impayés</p>
          <p className={`text-2xl font-extrabold mt-1 ${pending > 0 ? 'text-error' : 'text-success'}`}>{pending}</p>
          <p className="text-xs text-base-content/40">échéance(s)</p>
        </div>
      </div>

      {/* ── Notes récentes + Absences ──────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Notes */}
        <div className="card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-extrabold flex items-center gap-2">
                <AcademicCapIcon className="h-5 w-5 text-primary" /> Dernières notes
              </h2>
              <Link to="/children-grades" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                Tout voir <ChevronRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
            {grades.length === 0 ? (
              <p className="text-center text-sm text-base-content/30 py-6">Aucune note</p>
            ) : (
              <div className="space-y-2">
                {grades.slice(0, 6).map(g => (
                  <div key={g.id} className="flex items-center justify-between py-1.5 border-b border-base-200 last:border-0">
                    <div>
                      <p className="font-semibold text-sm">{g.subject}</p>
                      <p className="text-xs text-base-content/40">{g.title} · {new Date(g.date).toLocaleDateString('fr-FR')}</p>
                    </div>
                    <ScoreBadge score={g.score} max={g.max_score} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Absences */}
        <div className="card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-extrabold flex items-center gap-2">
                <CalendarDaysIcon className="h-5 w-5 text-warning" /> Absences récentes
              </h2>
            </div>
            {absences.length === 0 ? (
              <div className="flex flex-col items-center py-6 gap-2 text-success">
                <CheckCircleIcon className="h-8 w-8" />
                <p className="text-sm font-semibold">Aucune absence 🎉</p>
              </div>
            ) : (
              <div className="space-y-2">
                {absences.slice(0, 6).map(a => (
                  <div key={a.id} className="flex items-center justify-between py-1.5 border-b border-base-200 last:border-0">
                    <div>
                      <p className="font-semibold text-sm">
                        {new Date(a.date).toLocaleDateString('fr-FR', { weekday:'long', day:'numeric', month:'long' })}
                      </p>
                      <p className="text-xs text-base-content/40">
                        {a.period === 'journee' ? 'Journée entière' : a.period}
                        {a.justification && ` · ${a.justification}`}
                      </p>
                    </div>
                    {a.justified
                      ? <span className="badge badge-success badge-xs">Justifiée</span>
                      : <span className="badge badge-error badge-xs">Non justifiée</span>
                    }
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Finance ─────────────────────────────────────────────────────── */}
      <div className="card bg-base-100 border border-base-200 shadow-sm">
        <div className="card-body p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-extrabold flex items-center gap-2">
              <BanknotesIcon className="h-5 w-5 text-success" /> Échéancier
            </h2>
            <Link to="/my-finance" className="text-xs text-primary hover:underline flex items-center gap-0.5">
              Détails <ChevronRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
          {finance.length === 0 ? (
            <p className="text-center text-sm text-base-content/30 py-4">Aucune échéance</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table table-sm">
                <thead>
                  <tr className="text-xs">
                    <th>Échéance</th><th>Type</th><th className="text-right">Montant</th><th className="text-center">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {finance.slice(0, 5).map(i => {
                    const paid = (i.payments?.length ?? 0) > 0;
                    return (
                      <tr key={i.id}>
                        <td className="text-sm">{i.label}</td>
                        <td><span className="badge badge-ghost badge-xs">{i.fee?.type ?? '—'}</span></td>
                        <td className="text-right text-sm font-bold">{fmt(i.amount)} Ar</td>
                        <td className="text-center">
                          {paid
                            ? <span className="badge badge-success badge-xs">Payé</span>
                            : <span className="badge badge-error badge-xs">Impayé</span>
                          }
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
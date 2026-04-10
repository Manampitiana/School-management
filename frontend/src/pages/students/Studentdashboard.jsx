import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../../services/axios';
import { useStateContext } from '../../contexts/ContextProvider';
import {
  AcademicCapIcon, CalendarDaysIcon, BanknotesIcon, ClockIcon,
  CheckCircleIcon, ExclamationTriangleIcon, ChevronRightIcon,
  DocumentTextIcon, UserGroupIcon, TrophyIcon, ArrowPathIcon,
} from '@heroicons/react/24/outline';
import PageTitle from '../../components/PageTitle';

const fmt = n => new Intl.NumberFormat('fr-MG').format(n ?? 0);
const DAYS = ['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];

// ── Score badge ───────────────────────────────────────────────────────────────
function ScoreBadge({ score, max = 20 }) {
  const n = (score / max) * 20;
  const c = n >= 12 ? 'badge-success' : n >= 8 ? 'badge-warning' : 'badge-error';
  return <span className={`badge ${c} badge-sm font-bold`}>{score}/{max}</span>;
}

// ── Mention ───────────────────────────────────────────────────────────────────
function getMention(avg) {
  if (!avg || avg === '—') return null;
  const n = parseFloat(avg);
  if (n >= 16) return { label:'Très Bien',  color:'text-success', icon:'🏆' };
  if (n >= 14) return { label:'Bien',        color:'text-info',    icon:'⭐' };
  if (n >= 12) return { label:'Assez Bien',  color:'text-warning', icon:'👍' };
  if (n >= 10) return { label:'Passable',    color:'text-warning', icon:'✓'  };
  return              { label:'Insuffisant', color:'text-error',   icon:'⚠️' };
}

// ── Quick link card ───────────────────────────────────────────────────────────
function QuickLink({ to, icon, label, sub, color, badge }) {
  return (
    <Link to={to}
      className="card bg-base-100 border border-base-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group">
      <div className="card-body p-5">
        <div className="flex items-start justify-between">
          <div className={`w-11 h-11 rounded-xl ${color} flex items-center justify-center shrink-0`}>
            {icon}
          </div>
          {badge !== undefined && (
            <span className={`badge badge-sm font-bold ${badge > 0 ? 'badge-error' : 'badge-success'}`}>
              {badge > 0 ? badge : '✓'}
            </span>
          )}
        </div>
        <p className="font-extrabold text-base-content mt-3">{label}</p>
        <p className="text-xs text-base-content/50">{sub}</p>
        <div className="flex items-center gap-1 text-primary text-xs font-semibold mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
          Voir <ChevronRightIcon className="h-3 w-3" />
        </div>
      </div>
    </Link>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
export default function StudentDashboard() {
  const { currentUser } = useStateContext();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosClient.get('/student/dashboard')
      .then(({ data }) => setData(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // ── Données calculées ────────────────────────────────────────────────────────
  const student      = data?.student ?? currentUser;
  const grades       = data?.grades ?? [];
  const avgSubjects  = data?.avg_by_subject ?? [];
  const absences     = data?.absences ?? [];
  const installments = data?.installments ?? [];
  const schedules    = data?.schedules ?? [];

  const generalAvg = useMemo(() => {
    if (!avgSubjects.length) return '—';
    return (avgSubjects.reduce((s, a) => s + a.avg, 0) / avgSubjects.length).toFixed(2);
  }, [avgSubjects]);

  const mention      = getMention(generalAvg);
  const totalAbs     = absences.length;
  const unjustified  = absences.filter(a => !a.justified).length;
  const pendingFees  = installments.filter(i => !(i.payments?.length)).length;

  // Cours aujourd'hui
  const todayName = new Date().toLocaleDateString('fr-FR', { weekday: 'long' });
  // const todayIdx  = useMemo(() => {
  //   const d = new Date().getDay();
  //   return ({ 1:0, 2:1, 3:2, 4:3, 5:4, 6:5 })[d] ?? 0;
  // }, []);
  const todayIdx = useMemo(() => {
    const d = new Date().getDay();
    // 0=Dimanche, 1=Lundi, ... 6=Samedi
    // DAYS = ['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi']
    if (d === 0) return -1; // Dimanche = aucun cours
    return d - 1; // Lundi=0, Mardi=1, etc.
  }, []);
  // const todaySchedules = schedules.filter(s =>
  //   s.day === DAYS[todayIdx] || s.day === todayIdx
  // );

  const todaySchedules = todayIdx >= 0 
  ? schedules.filter(s => s.day === DAYS[todayIdx])
  : [];

  // Dernières notes (3)
  const recentGrades = [...grades].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 3);

  if (loading) return (
    <div className="flex items-center justify-center min-h-96">
      <span className="loading loading-spinner loading-lg text-primary" />
    </div>
  );

  return (
    <div className="px-10 py-8 space-y-6">
      <PageTitle title="Tableau de bord" />

      {/* ── Hero card étudiant ──────────────────────────────────────────── */}
      <div className="card bg-gradient-to-br from-primary to-primary/80 text-primary-content shadow-lg shadow-primary/20">
        <div className="card-body p-6">
          <div className="flex items-center gap-4">
            {/* Avatar */}
            <div className="w-16 h-16 rounded-2xl bg-primary-content/20 flex items-center justify-center text-3xl font-extrabold shrink-0">
              {student?.avatar
                ? <img src={student.avatar} className="w-full h-full rounded-2xl object-cover" alt="" />
                : student?.name?.charAt(0)?.toUpperCase()
              }
            </div>
            {/* Infos */}
            <div className="flex-1 min-w-0">
              <p className="font-extrabold text-xl truncate">
                Bonjour, {student?.name?.split(' ')[0]} 👋
              </p>
              <p className="text-primary-content/70 text-sm">
                {student?.classe?.name ?? data?.student?.classe?.name ?? '—'} · {student?.matricule}
              </p>
            </div>
            {/* Moyenne */}
            <div className="text-right hidden sm:block shrink-0">
              <p className="text-4xl font-extrabold">{generalAvg}</p>
              <p className="text-primary-content/60 text-xs">moyenne générale</p>
              {mention && (
                <p className="text-primary-content/80 text-xs font-semibold mt-0.5">
                  {mention.icon} {mention.label}
                </p>
              )}
            </div>
          </div>

          {/* Progress bar moyenne */}
          {generalAvg !== '—' && (
            <div className="mt-4">
              <div className="flex justify-between text-xs text-primary-content/60 mb-1">
                <span>Moyenne générale</span>
                <span>{generalAvg} / 20</span>
              </div>
              <div className="h-2 bg-primary-content/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-content rounded-full transition-all duration-1000"
                  style={{ width: `${(parseFloat(generalAvg) / 20) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Quick links ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <QuickLink
          to="/my-grades"
          icon={<AcademicCapIcon className="h-5 w-5 text-primary-content" />}
          color="bg-primary"
          label="Mes Notes"
          sub={`${grades.length} évaluation(s) · ${avgSubjects.length} matière(s)`}
        />
        <QuickLink
          to="/my-schedule"
          icon={<ClockIcon className="h-5 w-5 text-secondary-content" />}
          color="bg-secondary"
          label="Emploi du temps"
          sub={`${todaySchedules.length} cours aujourd'hui`}
        />
        <QuickLink
          to="/bulletin"
          icon={<DocumentTextIcon className="h-5 w-5 text-accent-content" />}
          color="bg-accent"
          label="Mon Bulletin"
          sub="Voir mes résultats détaillés"
        />
        <QuickLink
          to="/my-classe"
          icon={<UserGroupIcon className="h-5 w-5 text-info-content" />}
          color="bg-info"
          label="Ma Classe"
          sub="Camarades & enseignants"
        />
      </div>

      {/* ── Stats rapides ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label: 'Absences',
            value: totalAbs,
            sub: `${unjustified} non justifiée(s)`,
            color: totalAbs === 0 ? 'text-success' : unjustified > 0 ? 'text-error' : 'text-warning',
            icon: <CalendarDaysIcon className="h-4 w-4" />,
          },
          {
            label: 'Matières',
            value: avgSubjects.length,
            sub: `${grades.length} évaluations`,
            color: 'text-primary',
            icon: <AcademicCapIcon className="h-4 w-4" />,
          },
          {
            label: 'Finance',
            value: pendingFees > 0 ? `${pendingFees} impayé(s)` : '✓ OK',
            sub: pendingFees > 0 ? 'À régler' : 'À jour',
            color: pendingFees > 0 ? 'text-error' : 'text-success',
            icon: <BanknotesIcon className="h-4 w-4" />,
          },
          {
            label: 'Cours ce jour',
            value: todaySchedules.length,
            sub: todaySchedules.length > 0 ? `Dès ${todaySchedules[0]?.start_time?.slice(0,5)}` : 'Aucun cours',
            color: 'text-secondary',
            icon: <ClockIcon className="h-4 w-4" />,
          },
        ].map(({ label, value, sub, color, icon }) => (
          <div key={label} className="card bg-base-100 border border-base-200 shadow-sm p-4">
            <div className={`flex items-center gap-1.5 text-xs font-semibold ${color} mb-2`}>
              {icon} {label}
            </div>
            <p className={`text-xl font-extrabold ${color}`}>{value}</p>
            <p className="text-xs text-base-content/40 mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      {/* ── Contenu principal ────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Dernières notes */}
        <div className="card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-extrabold flex items-center gap-2">
                <AcademicCapIcon className="h-4 w-4 text-primary" /> Dernières notes
              </h2>
              <Link to="/my-grades" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                Toutes <ChevronRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
            {recentGrades.length === 0 ? (
              <p className="text-center text-sm text-base-content/30 py-6">Aucune note</p>
            ) : (
              <div className="space-y-3">
                {recentGrades.map(g => (
                  <div key={g.id} className="flex items-center gap-3 pb-2 border-b border-base-200 last:border-0 last:pb-0">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{g.subject}</p>
                      <p className="text-xs text-base-content/40">{g.title} · {new Date(g.date).toLocaleDateString('fr-FR')}</p>
                    </div>
                    <ScoreBadge score={g.score} max={g.max_score} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Cours aujourd'hui */}
        <div className="card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-extrabold flex items-center gap-2">
                <ClockIcon className="h-4 w-4 text-secondary" />
                {todayName.charAt(0).toUpperCase() + todayName.slice(1)}
              </h2>
              <Link to="/my-schedule" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                EDT <ChevronRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
            {todaySchedules.length === 0 ? (
              <div className="flex flex-col items-center py-6 gap-2 text-base-content/30">
                <CheckCircleIcon className="h-8 w-8" />
                <p className="text-sm font-semibold">Pas de cours aujourd'hui</p>
              </div>
            ) : (
              <div className="space-y-2">
                {todaySchedules.map(s => (
                  <div key={s.id} className="flex gap-3 items-start p-2.5 rounded-xl bg-base-200/40">
                    <span className="text-xs text-base-content/40 font-mono w-20 shrink-0 pt-0.5">
                      {(s.start_time ?? '').slice(0,5)}–{(s.end_time ?? '').slice(0,5)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{s.subject ?? s.subject_name}</p>
                      <p className="text-xs text-base-content/40 truncate">
                        {s.teacher_name ?? s.teacher?.name}
                        {s.room ? ` · ${s.room}` : ''}
                      </p>
                    </div>
                    {s.color && (
                      <div className="w-2 h-2 rounded-full shrink-0 mt-1.5"
                        style={{ backgroundColor: s.color }} />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Absences récentes + Finance */}
        <div className="space-y-4">
          {/* Absences */}
          <div className="card bg-base-100 border border-base-200 shadow-sm">
            <div className="card-body p-5">
              <h2 className="font-extrabold flex items-center gap-2 mb-3">
                <CalendarDaysIcon className="h-4 w-4 text-warning" /> Absences récentes
              </h2>
              {absences.length === 0 ? (
                <div className="flex items-center gap-2 text-success text-sm font-semibold py-2">
                  <CheckCircleIcon className="h-5 w-5" /> Aucune absence 🎉
                </div>
              ) : (
                <div className="space-y-2">
                  {absences.slice(0, 3).map(a => (
                    <div key={a.id} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold">
                          {new Date(a.date).toLocaleDateString('fr-FR', { day:'numeric', month:'short' })}
                        </p>
                        <p className="text-xs text-base-content/40">
                          {a.period === 'journee' ? 'Journée' : a.period}
                        </p>
                      </div>
                      {a.justified
                        ? <span className="badge badge-success badge-xs">Justifiée</span>
                        : <span className="badge badge-error badge-xs">Non justifiée</span>
                      }
                    </div>
                  ))}
                  {absences.length > 3 && (
                    <p className="text-xs text-base-content/40 text-center">
                      +{absences.length - 3} autre(s)
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Finance */}
          <div className="card bg-base-100 border border-base-200 shadow-sm">
            <div className="card-body p-5">
              <h2 className="font-extrabold flex items-center gap-2 mb-3">
                <BanknotesIcon className="h-4 w-4 text-success" /> Finance
              </h2>
              {pendingFees === 0 ? (
                <div className="flex items-center gap-2 text-success text-sm font-semibold py-1">
                  <CheckCircleIcon className="h-5 w-5" /> Tout est à jour ✓
                </div>
              ) : (
                <div className="space-y-2">
                  {installments.filter(i => !(i.payments?.length)).slice(0, 3).map(i => (
                    <div key={i.id} className="flex items-center justify-between">
                      <p className="text-sm font-semibold truncate flex-1">{i.label}</p>
                      <span className="badge badge-error badge-xs ml-2 shrink-0">
                        {fmt(i.amount)} Ar
                      </span>
                    </div>
                  ))}
                  {pendingFees > 3 && (
                    <p className="text-xs text-base-content/40 text-center">
                      +{pendingFees - 3} échéance(s)
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Moyennes par matière ──────────────────────────────────────────── */}
      {avgSubjects.length > 0 && (
        <div className="card bg-base-100 border border-base-200 shadow-sm">
          <div className="card-body p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-extrabold flex items-center gap-2">
                <TrophyIcon className="h-4 w-4 text-warning" /> Mes moyennes
              </h2>
              <Link to="/my-grades" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                Détails <ChevronRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {avgSubjects.map(a => (
                <div key={a.subject} className="flex items-center gap-3 p-3 rounded-xl bg-base-200/40">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{a.subject}</p>
                    <div className="h-1.5 bg-base-200 rounded-full mt-1.5 overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${(a.avg / 20) * 100}%`,
                          backgroundColor: a.avg >= 12 ? 'oklch(var(--su))' : a.avg >= 8 ? 'oklch(var(--wa))' : 'oklch(var(--er))'
                        }} />
                    </div>
                  </div>
                  <span className={`text-lg font-extrabold shrink-0 w-12 text-right
                    ${a.avg >= 12 ? 'text-success' : a.avg >= 8 ? 'text-warning' : 'text-error'}`}>
                    {a.avg}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
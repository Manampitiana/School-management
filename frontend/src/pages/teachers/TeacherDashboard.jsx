import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../../services/axios';
import { useStateContext } from '../../contexts/ContextProvider';
import {
  AcademicCapIcon, CalendarDaysIcon, ClockIcon, UserGroupIcon,
  CheckCircleIcon, ChevronRightIcon, DocumentTextIcon
} from '@heroicons/react/24/outline';
import PageTitle from '../../components/PageTitle';

const DAYS = ['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];

export default function TeacherDashboard() {
  const { currentUser } = useStateContext();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosClient.get('/teacher/dashboard')
      .then(({ data }) => setData(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const teacher = data?.teacher ?? currentUser;
  const classes      = data?.classes ?? [];
  const schedules    = data?.schedules ?? [];
  const evaluations  = data?.evaluations ?? [];
  const absences     = data?.absences ?? [];

  // Cours aujourd'hui
  const todayIdx = useMemo(() => {
    const d = new Date().getDay();
    if (d === 0) return -1; // Dimanche aucun cours
    return d - 1;
  }, []);

  const todaySchedules = todayIdx >= 0
    ? schedules.filter(s => s.day === DAYS[todayIdx])
    : [];

  if (loading) return (
    <div className="flex items-center justify-center min-h-96">
      <span className="loading loading-spinner loading-lg text-primary" />
    </div>
  );

  return (
    <div className="px-4 lg:px-8 py-6 space-y-6">
      <PageTitle title="Tableau de bord" />

      {/* ── Hero card teacher ── */}
      <div className="card bg-gradient-to-br from-secondary to-secondary/80 text-secondary-content shadow-lg shadow-secondary/20">
        <div className="card-body p-6 flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-secondary-content/20 flex items-center justify-center text-3xl font-extrabold shrink-0">
            {teacher?.avatar
              ? <img src={teacher.avatar} className="w-full h-full rounded-2xl object-cover" alt="" />
              : teacher?.name?.charAt(0)?.toUpperCase()
            }
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-extrabold text-xl truncate">Bonjour, {teacher?.name?.split(' ')[0]} 👋</p>
            <p className="text-secondary-content/70 text-sm">Enseignant · {teacher?.email}</p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-xl font-extrabold">{classes.length}</p>
            <p className="text-secondary-content/60 text-xs">Classe(s) gérée(s)</p>
          </div>
        </div>
      </div>

      {/* ── Quick Links ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/teacher/classes" className="card bg-base-100 border border-base-200 shadow-sm hover:shadow-md transition-all duration-200 p-5">
          <div className="flex items-center justify-between">
            <div className="text-primary"><UserGroupIcon className="h-5 w-5" /></div>
            <span className="font-bold">{classes.length}</span>
          </div>
          <p className="mt-3 font-extrabold text-base-content">Mes Classes</p>
          <p className="text-xs text-base-content/50">{classes.reduce((s,c)=>s+c.students_count,0)} élèves</p>
        </Link>

        <Link to="/teacher/schedule" className="card bg-base-100 border border-base-200 shadow-sm hover:shadow-md transition-all duration-200 p-5">
          <div className="flex items-center justify-between">
            <div className="text-secondary"><ClockIcon className="h-5 w-5" /></div>
            <span className="font-bold">{todaySchedules.length}</span>
          </div>
          <p className="mt-3 font-extrabold text-base-content">Cours aujourd'hui</p>
          <p className="text-xs text-base-content/50">{todaySchedules.length > 0 ? `${todaySchedules.length} cours` : 'Aucun'}</p>
        </Link>

        <Link to="/teacher/evaluations" className="card bg-base-100 border border-base-200 shadow-sm hover:shadow-md transition-all duration-200 p-5">
          <div className="flex items-center justify-between">
            <div className="text-accent"><DocumentTextIcon className="h-5 w-5" /></div>
            <span className="font-bold">{evaluations.length}</span>
          </div>
          <p className="mt-3 font-extrabold text-base-content">Évaluations</p>
          <p className="text-xs text-base-content/50">{evaluations.filter(e => !e.checked).length} à corriger</p>
        </Link>

        <Link to="/teacher/absences" className="card bg-base-100 border border-base-200 shadow-sm hover:shadow-md transition-all duration-200 p-5">
          <div className="flex items-center justify-between">
            <div className="text-warning"><CalendarDaysIcon className="h-5 w-5" /></div>
            <span className="font-bold">{absences.length}</span>
          </div>
          <p className="mt-3 font-extrabold text-base-content">Absences</p>
          <p className="text-xs text-base-content/50">{absences.filter(a=>!a.justified).length} non justifiées</p>
        </Link>
      </div>

      {/* ── Classes & élèves ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {classes.map(c => (
          <div key={c.id} className="card bg-base-100 border border-base-200 shadow-sm">
            <div className="card-body p-5">
              <h2 className="font-extrabold text-sm mb-3">{c.name} · {c.level}</h2>
              <div className="space-y-2">
                {c.students.map(s => (
                  <div key={s.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-base-200 flex items-center justify-center text-xs">{s.name[0]}</span>
                      <p className="text-sm truncate">{s.name}</p>
                    </div>
                    <span className="text-xs text-base-content/50">{s.average ?? '—'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}t
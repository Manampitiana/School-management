import { useState, useEffect } from 'react';
import axiosClient from '../../services/axios';
import { useStateContext } from '../../contexts/ContextProvider';
import {
  CalendarDaysIcon, CheckCircleIcon, ExclamationTriangleIcon,
  FunnelIcon, XMarkIcon,
} from '@heroicons/react/24/outline';
import PageTitle from '../../components/PageTitle';

const PERIOD_LABEL = {
  journee:    'Journée entière',
  matin:      'Matin',
  'apres-midi':'Après-midi',
  heure:      'Par heure',
};

export default function StudentAbsences() {
  const { currentUser } = useStateContext();
  const [absences, setAbsences] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState('all'); // all | justified | unjustified

  useEffect(() => {
    if (!currentUser?.id) return;
    axiosClient.get(`/absences/student/${currentUser.id}`)
      .then(({ data }) => setAbsences(data.absences ?? data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [currentUser]);

  const filtered = filter === 'all' ? absences
    : filter === 'justified'   ? absences.filter(a =>  a.justified)
    : absences.filter(a => !a.justified);

  const total       = absences.length;
  const justified   = absences.filter(a =>  a.justified).length;
  const unjustified = total - justified;

  if (loading) return (
    <div className="flex items-center justify-center min-h-96">
      <span className="loading loading-spinner loading-lg text-primary" />
    </div>
  );

  return (
    <div className="px-10 py-8 space-y-5">
      <PageTitle title="Mes Absences" />

      <h1 className="text-2xl font-extrabold flex items-center gap-2">
        <CalendarDaysIcon className="h-6 w-6 text-primary" /> Mes Absences
      </h1>

      {/* ── Stats ───────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card bg-base-100 border border-base-200 shadow-sm p-4 text-center">
          <p className="text-3xl font-extrabold text-base-content">{total}</p>
          <p className="text-xs text-base-content/50 mt-1">Total absences</p>
        </div>
        <div className="card bg-base-100 border border-success/20 shadow-sm p-4 text-center">
          <p className="text-3xl font-extrabold text-success">{justified}</p>
          <p className="text-xs text-base-content/50 mt-1">Justifiées</p>
        </div>
        <div className="card bg-base-100 border border-error/20 shadow-sm p-4 text-center">
          <p className="text-3xl font-extrabold text-error">{unjustified}</p>
          <p className="text-xs text-base-content/50 mt-1">Non justifiées</p>
        </div>
      </div>

      {/* ── Filtres ─────────────────────────────────────────────────────── */}
      <div className="flex gap-2">
        {[
          { key:'all',         label:`Toutes (${total})` },
          { key:'justified',   label:`Justifiées (${justified})` },
          { key:'unjustified', label:`Non justifiées (${unjustified})` },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`btn btn-sm rounded-full ${filter === f.key ? 'btn-primary' : 'btn-ghost border border-base-300'}`}>
            {f.label}
          </button>
        ))}
      </div>

      {/* ── Liste ───────────────────────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center py-16 gap-3 text-success">
          <CheckCircleIcon className="h-16 w-16" />
          <p className="font-extrabold text-lg">Aucune absence 🎉</p>
          <p className="text-sm text-base-content/40">Continuez comme ça !</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(a => (
            <div key={a.id}
              className={`card border shadow-sm transition-all hover:shadow-md
                ${a.justified ? 'bg-base-100 border-base-200' : 'bg-error/5 border-error/20'}`}>
              <div className="card-body p-4 flex flex-row items-center gap-4">
                {/* Icône */}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0
                  ${a.justified ? 'bg-success/15' : 'bg-error/15'}`}>
                  {a.justified
                    ? <CheckCircleIcon       className="h-5 w-5 text-success" />
                    : <ExclamationTriangleIcon className="h-5 w-5 text-error"   />
                  }
                </div>

                {/* Infos */}
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-base-content">
                    {new Date(a.date).toLocaleDateString('fr-FR', {
                      weekday:'long', day:'numeric', month:'long', year:'numeric'
                    })}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    <span className="badge badge-ghost badge-xs">
                      {PERIOD_LABEL[a.period] ?? a.period}
                    </span>
                    {a.justification && (
                      <span className="text-xs text-base-content/50">· {a.justification}</span>
                    )}
                    {a.notes && (
                      <span className="text-xs text-base-content/40 italic">{a.notes}</span>
                    )}
                  </div>
                </div>

                {/* Badge statut */}
                {a.justified
                  ? <span className="badge badge-success font-semibold shrink-0">Justifiée</span>
                  : <span className="badge badge-error font-semibold shrink-0">Non justifiée</span>
                }
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
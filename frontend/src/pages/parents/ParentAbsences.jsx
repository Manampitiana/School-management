import { useState, useEffect } from 'react';
import axiosClient from '../../services/axios';
import {
  CalendarDaysIcon, CheckCircleIcon, ExclamationTriangleIcon,
  UserCircleIcon, ChevronRightIcon, FunnelIcon,
} from '@heroicons/react/24/outline';
import PageTitle from '../../components/PageTitle';

const PERIOD_LABEL = {
  journee:     'Journée entière',
  matin:       'Matin',
  'apres-midi':'Après-midi',
  heure:       'Par heure',
};

const PERIOD_COLOR = {
  journee:    '#ef4444',
  matin:      '#f59e0b',
  'apres-midi':'#f59e0b',
  heure:      '#3b82f6',
};

export default function ParentAbsences() {
  const [children,    setChildren]    = useState([]);
  const [allAbsences, setAllAbsences] = useState({});
  const [active,      setActive]      = useState('all');
  const [loading,     setLoading]     = useState(true);
  const [filter,      setFilter]      = useState('all');

  useEffect(() => {
    axiosClient.get('/parent/dashboard')
      .then(async ({ data }) => {
        const kids = data.children ?? [];
        setChildren(kids);
        if (!kids.length) return;

        const results = await Promise.all(
          kids.map(async (c) => {
            try {
              const r = await axiosClient.get(`/absences/student/${c.id}`);
              const abs = r.data.absences ?? r.data ?? [];
              return { id: c.id, absences: Array.isArray(abs) ? abs : [] };
            } catch {
              try {
                const r2 = await axiosClient.get(`/absences`, { params: { student_id: c.id, per_page: 200 } });
                const abs2 = r2.data.data ?? r2.data ?? [];
                return { id: c.id, absences: Array.isArray(abs2) ? abs2 : [] };
              } catch {
                return { id: c.id, absences: [] };
              }
            }
          })
        );

        const map = {};
        results.forEach(r => { map[r.id] = r.absences; });
        setAllAbsences(map);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const displayedAbsences = active === 'all'
    ? Object.values(allAbsences).flat()
    : allAbsences[active] ?? [];

  const allFlat    = Object.values(allAbsences).flat();
  const totalAll   = allFlat.length;
  const justAll    = allFlat.filter(a =>  a.justified).length;
  const unjustAll  = totalAll - justAll;

  const filtered = filter === 'justified'   ? displayedAbsences.filter(a =>  a.justified)
    : filter === 'unjustified' ? displayedAbsences.filter(a => !a.justified)
    : displayedAbsences;

  const totalCurrent  = displayedAbsences.length;
  const justCurrent   = displayedAbsences.filter(a =>  a.justified).length;
  const unjustCurrent = totalCurrent - justCurrent;
  const activeChild   = children.find(c => c.id === active);

  // Grouper par mois
  const groupedByMonth = [...filtered]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .reduce((acc, a) => {
      const key = new Date(a.date).toLocaleDateString('fr-FR', { month:'long', year:'numeric' });
      if (!acc[key]) acc[key] = [];
      acc[key].push(a);
      return acc;
    }, {});

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center animate-pulse">
          <CalendarDaysIcon className="h-6 w-6 text-primary" />
        </div>
        <p className="text-sm text-base-content/40 font-medium">Chargement...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-base-200/30">
      <PageTitle title="Absences" />

      {/* ── Hero header ──────────────────────────────────────────────────── */}
      <div className="bg-base-100 border-b border-base-200">
        <div className="px-10 py-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-primary uppercase tracking-widest mb-1">
                Suivi des présences
              </p>
              <h1 className="text-3xl font-extrabold text-base-content">Absences</h1>
            </div>
            {/* Score global */}
            {totalAll > 0 ? (
              <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-error/10 border border-error/20">
                <ExclamationTriangleIcon className="h-4 w-4 text-error" />
                <span className="text-sm font-bold text-error">{unjustAll} non justifiée{unjustAll > 1 ? 's' : ''}</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-success/10 border border-success/20">
                <CheckCircleIcon className="h-4 w-4 text-success" />
                <span className="text-sm font-bold text-success">Parfait !</span>
              </div>
            )}
          </div>

          {/* ── Stats globales 3 colonnes ──────────────────────────────── */}
          <div className="grid grid-cols-3 gap-3 mt-6">
            {[
              { value: totalAll,  label: 'Total',           color: 'text-base-content',  bg: 'bg-base-200/60'     },
              { value: justAll,   label: 'Justifiées',      color: 'text-success',        bg: 'bg-success/8'       },
              { value: unjustAll, label: 'Non justifiées',  color: 'text-error',          bg: 'bg-error/8'         },
            ].map(({ value, label, color, bg }) => (
              <div key={label} className={`${bg} rounded-2xl p-4 text-center`}>
                <p className={`text-3xl font-black ${color}`}>{value}</p>
                <p className="text-xs text-base-content/50 mt-0.5 font-medium">{label}</p>
              </div>
            ))}
          </div>

          {/* ── Sélecteur enfant ─────────────────────────────────────────── */}
          {children.length > 0 && (
            <div className="flex gap-2 flex-wrap mt-5">
              {children.length > 1 && (
                <button onClick={() => { setActive('all'); setFilter('all'); }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-sm font-bold transition-all
                    ${active === 'all'
                      ? 'bg-primary text-primary-content shadow-lg shadow-primary/20'
                      : 'bg-base-200 text-base-content hover:bg-base-300'}`}>
                  <span>Tous</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded-lg font-black
                    ${active === 'all' ? 'bg-white/20' : 'bg-base-300'}`}>
                    {totalAll}
                  </span>
                </button>
              )}
              {children.map(c => {
                const abs = allAbsences[c.id] ?? [];
                const unj = abs.filter(a => !a.justified).length;
                const isActive = active === c.id;
                return (
                  <button key={c.id} onClick={() => { setActive(c.id); setFilter('all'); }}
                    className={`flex items-center gap-2.5 px-4 py-2 rounded-2xl text-sm font-bold transition-all
                      ${isActive
                        ? 'bg-primary text-primary-content shadow-lg shadow-primary/20'
                        : 'bg-base-200 text-base-content hover:bg-base-300'}`}>
                    {/* Avatar initial */}
                    <div className={`w-5 h-5 rounded-lg flex items-center justify-center text-xs font-black
                      ${isActive ? 'bg-white/20' : 'bg-base-content/10'}`}>
                      {c.name.charAt(0)}
                    </div>
                    {/* <span>{c.name.split(' ')[]}</span> */}
                    <span>{c.name}</span>
                    {/* Badge absence count */}
                    <span className={`text-xs px-1.5 py-0.5 rounded-lg font-black
                      ${isActive
                        ? 'bg-white/20'
                        : unj > 0 ? 'bg-error/15 text-error' : 'bg-success/15 text-success'}`}>
                      {abs.length}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Contenu principal ─────────────────────────────────────────────── */}
      <div className="px-12 py-8 space-y-5">

        {/* ── Stats sélection + filtres ─────────────────────────────────── */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          {/* Stats mini */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-sm">
              <span className="w-2 h-2 rounded-full bg-error inline-block" />
              <span className="font-bold text-error">{unjustCurrent}</span>
              <span className="text-base-content/40">non just.</span>
            </div>
            <div className="w-px h-4 bg-base-300" />
            <div className="flex items-center gap-1.5 text-sm">
              <span className="w-2 h-2 rounded-full bg-success inline-block" />
              <span className="font-bold text-success">{justCurrent}</span>
              <span className="text-base-content/40">justifiées</span>
            </div>
          </div>

          {/* Filtres pills */}
          <div className="flex items-center gap-1 bg-base-200 rounded-2xl p-1">
            <FunnelIcon className="h-3.5 w-3.5 text-base-content/30 ml-1.5" />
            {[
              { key: 'all',         label: 'Toutes'        },
              { key: 'unjustified', label: 'Non justifiées'},
              { key: 'justified',   label: 'Justifiées'    },
            ].map(f => (
              <button key={f.key} onClick={() => setFilter(f.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all
                  ${filter === f.key
                    ? 'bg-base-100 text-base-content shadow-sm'
                    : 'text-base-content/50 hover:text-base-content'}`}>
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Aucune absence ────────────────────────────────────────────── */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center py-20 gap-4">
            <div className="w-16 h-16 rounded-3xl bg-success/10 flex items-center justify-center">
              <CheckCircleIcon className="h-8 w-8 text-success" />
            </div>
            <div className="text-center">
              <p className="font-extrabold text-lg text-base-content">Aucune absence 🎉</p>
              <p className="text-sm text-base-content/40 mt-1">
                {active === 'all'
                  ? 'Aucune absence dans cette catégorie'
                  : `${activeChild?.name.split(' ')[0]} n'a aucune absence ici`}
              </p>
            </div>
          </div>

        ) : (
          /* ── Liste groupée par mois ───────────────────────────────────── */
          <div className="space-y-6">
            {Object.entries(groupedByMonth).map(([month, absGroup]) => (
              <div key={month}>
                {/* Label mois */}
                <div className="flex items-center gap-3 mb-3">
                  <p className="text-xs font-extrabold text-base-content/40 uppercase tracking-widest capitalize">
                    {month}
                  </p>
                  <div className="flex-1 h-px bg-base-200" />
                  <span className="text-xs font-bold text-base-content/30">{absGroup.length}</span>
                </div>

                {/* Cards absence */}
                <div className="space-y-2">
                  {absGroup.map(a => {
                    const childName = active === 'all'
                      ? children.find(c => String(c.id) === String(a.student_id))?.name
                      : null;

                    return (
                      <div key={a.id}
                        className={`group relative flex items-center gap-4 p-4 rounded-2xl border transition-all hover:shadow-md
                          ${a.justified
                            ? 'bg-base-100 border-base-200 hover:border-success/30'
                            : 'bg-base-100 border-error/20 hover:border-error/40'}`}>

                        {/* Barre colorée gauche */}
                        <div className={`absolute left-0 top-3 bottom-3 w-1 rounded-full
                          ${a.justified ? 'bg-success' : 'bg-error'}`} />

                        {/* Icône période */}
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ml-2"
                          style={{ backgroundColor: (PERIOD_COLOR[a.period] ?? '#6b7280') + '15' }}>
                          <CalendarDaysIcon className="h-5 w-5"
                            style={{ color: PERIOD_COLOR[a.period] ?? '#6b7280' }} />
                        </div>

                        {/* Infos */}
                        <div className="flex-1 min-w-0">
                          {/* Nom enfant si "Tous" */}
                          {childName && (
                            <p className="text-xs font-extrabold text-primary mb-0.5">
                              {childName.split(' ')[0]}
                            </p>
                          )}
                          <p className="font-bold text-sm text-base-content capitalize">
                            {new Date(a.date).toLocaleDateString('fr-FR', {
                              weekday:'long', day:'numeric', month:'long'
                            })}
                          </p>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            {/* Période pill */}
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-lg"
                              style={{
                                backgroundColor: (PERIOD_COLOR[a.period] ?? '#6b7280') + '15',
                                color: PERIOD_COLOR[a.period] ?? '#6b7280',
                              }}>
                              {PERIOD_LABEL[a.period] ?? a.period}
                            </span>
                            {/* Justification */}
                            {a.justification && (
                              <span className="text-xs text-base-content/50 italic">
                                · {a.justification}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Badge statut */}
                        <div className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold
                          ${a.justified
                            ? 'bg-success/10 text-success'
                            : 'bg-error/10 text-error'}`}>
                          {a.justified
                            ? <><CheckCircleIcon className="h-3.5 w-3.5" /> Justifiée</>
                            : <><ExclamationTriangleIcon className="h-3.5 w-3.5" /> Non justifiée</>
                          }
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
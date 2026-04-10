import { useState, useEffect, useCallback } from 'react';
import axiosClient from '../../services/axios';
import { useStateContext } from '../../contexts/ContextProvider';
import {
  CalendarDaysIcon, CheckCircleIcon, ExclamationTriangleIcon,
  ClipboardDocumentListIcon, ChevronLeftIcon, ChevronRightIcon,
  ArrowPathIcon, UserGroupIcon,
} from '@heroicons/react/24/outline';
import PageTitle from '../../components/PageTitle';
import toast from 'react-hot-toast';

const PERIOD_OPTS = [
  { value: 'matin',       label: 'Matin'            },
  { value: 'apres-midi',  label: 'Après-midi'       },
  { value: 'journee',     label: 'Journée entière'  },
];

// ── Fiche présence modal ──────────────────────────────────────────────────────
function FichePresence({ classe, date, onClose, onSaved }) {
  const [students,  setStudents]  = useState([]);
  const [absents,   setAbsents]   = useState([]); // ids des absents
  const [period,    setPeriod]    = useState('journee');
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  // Absences déjà enregistrées ce jour
  const [existing,  setExisting]  = useState([]);

  useEffect(() => {
    Promise.all([
      // Élèves de la classe
      axiosClient.get(`/students?class_id=${classe.id}&per_page=200`),
      // Absences déjà enregistrées ce jour pour cette classe
      axiosClient.get(`/absences?class_id=${classe.id}&date=${date}`),
    ])
      .then(([studRes, absRes]) => {
        const studs = studRes.data.data ?? studRes.data;
        const exAbs = absRes.data.data ?? absRes.data;
        setStudents(studs);
        setExisting(exAbs);
        // Pré-cocher les déjà absents
        setAbsents(exAbs.map(a => a.student_id));
      })
      .catch(() => toast.error('Erreur chargement'))
      .finally(() => setLoading(false));
  }, [classe.id, date]);

  const toggle = (id) =>
    setAbsents(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const selectAll  = () => setAbsents(students.map(s => s.id));
  const clearAll   = () => setAbsents([]);

  const handleSave = async () => {
    setSaving(true);
    try {
      // Supprimer absences retirées (étudiant était absent, maintenant présent)
      const toDelete = existing.filter(a => !absents.includes(a.student_id));
      await Promise.all(toDelete.map(a => axiosClient.delete(`/absences/${a.id}`)));

      // Ajouter nouveaux absents (pas encore dans existing)
      const existingIds = existing.map(a => a.student_id);
      const toAdd = absents.filter(id => !existingIds.includes(id));

      if (toAdd.length > 0) {
        await axiosClient.post('/absences/bulk', {
          class_id: classe.id,
          date,
          period,
          absences: toAdd,
        });
      }

      toast.success('Fiche de présence enregistrée');
      onSaved();
    } catch {
      toast.error('Erreur lors de l\'enregistrement');
    } finally {
      setSaving(false);
    }
  };

  const present = students.length - absents.length;

  return (
    <div className="modal modal-open">
      <div className="modal-box max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-extrabold text-lg flex items-center gap-2">
              <ClipboardDocumentListIcon className="h-5 w-5 text-primary" />
              Fiche de présence
            </h3>
            <p className="text-sm text-base-content/50">
              {classe.name} · {new Date(date).toLocaleDateString('fr-FR', {
                weekday:'long', day:'numeric', month:'long'
              })}
            </p>
          </div>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-circle text-xl">✕</button>
        </div>

        {/* Période */}
        <div className="flex gap-2 mb-4">
          {PERIOD_OPTS.map(p => (
            <button key={p.value} onClick={() => setPeriod(p.value)}
              className={`btn btn-xs rounded-full flex-1 ${period === p.value ? 'btn-primary' : 'btn-ghost border border-base-300'}`}>
              {p.label}
            </button>
          ))}
        </div>

        {/* Résumé rapide */}
        {!loading && (
          <div className="flex gap-3 mb-3 p-3 bg-base-200/50 rounded-xl text-sm">
            <span className="text-success font-bold">✓ {present} présents</span>
            <span className="text-base-content/30">·</span>
            <span className="text-error font-bold">✗ {absents.length} absents</span>
            <span className="text-base-content/30">·</span>
            <span className="text-base-content/50">{students.length} total</span>
          </div>
        )}

        {/* Actions rapides */}
        {!loading && (
          <div className="flex gap-2 mb-2 justify-end">
            <button onClick={clearAll}  className="btn btn-xs btn-ghost">Tous présents</button>
            <button onClick={selectAll} className="btn btn-xs btn-ghost text-error">Tous absents</button>
          </div>
        )}

        {/* Liste élèves */}
        {loading ? (
          <div className="flex justify-center py-8">
            <span className="loading loading-spinner loading-md text-primary" />
          </div>
        ) : students.length === 0 ? (
          <p className="text-center text-sm text-base-content/30 py-6">Aucun élève dans cette classe</p>
        ) : (
          <div className="border border-base-200 rounded-xl overflow-hidden max-h-72 overflow-y-auto">
            {students.map((s, i) => {
              const isAbsent = absents.includes(s.id);
              return (
                <label key={s.id}
                  className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors
                    ${i < students.length - 1 ? 'border-b border-base-200' : ''}
                    ${isAbsent ? 'bg-error/5' : 'hover:bg-base-200/40'}`}>
                  {/* Checkbox custom */}
                  <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all shrink-0
                    ${isAbsent
                      ? 'bg-error border-error text-white'
                      : 'border-base-300 bg-base-100'}`}
                    onClick={() => toggle(s.id)}>
                    {isAbsent && <span className="text-xs font-bold text-error-content">✗</span>}
                    {!isAbsent && <span className="text-xs font-bold text-success">✓</span>}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold text-sm ${isAbsent ? 'text-error' : 'text-base-content'}`}>
                      {s.name}
                    </p>
                    <p className="text-xs text-base-content/40">{s.matricule}</p>
                  </div>

                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isAbsent ? 'bg-error/15 text-error' : 'bg-success/15 text-success'}`}>
                    {isAbsent ? 'Absent' : 'Présent'}
                  </span>
                </label>
              );
            })}
          </div>
        )}

        <div className="modal-action mt-4">
          <button onClick={onClose} className="btn btn-ghost">Annuler</button>
          <button onClick={handleSave} disabled={saving || loading} className="btn btn-primary gap-2">
            {saving
              ? <span className="loading loading-spinner loading-xs" />
              : <CheckCircleIcon className="h-4 w-4" />
            }
            Enregistrer la fiche
          </button>
        </div>
      </div>
      <div className="modal-backdrop" onClick={onClose} />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TEACHER ABSENCES PAGE
// ══════════════════════════════════════════════════════════════════════════════
export default function TeacherAbsences() {
  const { currentUser } = useStateContext();

  const [classes,     setClasses]     = useState([]);
  const [activeClass, setActiveClass] = useState(null);
  const [absences,    setAbsences]    = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [loadingAbs,  setLoadingAbs]  = useState(false);
  const [showFiche,   setShowFiche]   = useState(false);

  // Date — navigation jour par jour
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const prevDay = () => {
    const d = new Date(date);
    d.setDate(d.getDate() - 1);
    setDate(d.toISOString().slice(0, 10));
  };
  const nextDay = () => {
    const d = new Date(date);
    d.setDate(d.getDate() + 1);
    setDate(d.toISOString().slice(0, 10));
  };
  const isToday = date === new Date().toISOString().slice(0, 10);

  // ── Charger classes du teacher ─────────────────────────────────────────────
  useEffect(() => {
    if (!currentUser?.id) return;
    axiosClient.get(`/teachers/${currentUser.id}/classes`)
      .then(({ data }) => {
        const cls = data.classes ?? data ?? [];
        setClasses(cls);
        if (cls.length) setActiveClass(cls[0]);
      })
      .catch(() => toast.error('Erreur chargement classes'))
      .finally(() => setLoading(false));
  }, [currentUser]);
  // ── Charger absences classe + date ─────────────────────────────────────────
  const fetchAbsences = useCallback(async () => {
    if (!activeClass) return; // ← tsy miditra raha mbola null
    setLoadingAbs(true);
    try {
      const { data } = await axiosClient.get('/absences', {
        params: { class_id: activeClass.id, date },
      });
      // console.log('Absences response:', data);
      setAbsences(data.data ?? data);
    } catch (e) {
      console.error(e.response?.data);
      toast.error('Erreur chargement absences');
    } finally {
      setLoadingAbs(false);
    }
  }, [activeClass, date]);
  
  useEffect(() => { fetchAbsences(); }, [fetchAbsences]);

  // Stats
  const totalStudents = activeClass?.students_count ?? 0;
  const totalAbsents  = absences.length;
  const totalPresents = Math.max(0, totalStudents - totalAbsents);
  const tauxPresence  = totalStudents > 0
    ? Math.round((totalPresents / totalStudents) * 100)
    : 100;

  if (loading) return (
    <div className="flex items-center justify-center min-h-96">
      <span className="loading loading-spinner loading-lg text-primary" />
    </div>
  );

  if (classes.length === 0) return (
    <div className="px-4 lg:px-12 py-6">
      <div className="flex flex-col items-center py-16 gap-3 text-base-content/30">
        <UserGroupIcon className="h-16 w-16" />
        <p className="font-extrabold text-lg">Aucune classe assignée</p>
        <p className="text-sm">Contactez l'administrateur</p>
      </div>
    </div>
  );

  return (
    <div className="px-10 py-8 space-y-5">
      <PageTitle title="Gestion des présences" />

      {/* ── Header ───────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <CalendarDaysIcon className="h-6 w-6 text-primary" />
          Gestion des présences
        </h1>
        <button
          onClick={() => setShowFiche(true)}
          className="btn btn-primary gap-2">
          <ClipboardDocumentListIcon className="h-4 w-4" />
          Faire l'appel
        </button>
      </div>

      {/* ── Sélecteur classe ──────────────────────────────────────────────── */}
      
{classes.length > 0 && (
  <div className="flex gap-2 flex-wrap">
    {classes.map(c => (
      <button key={c.id}
        onClick={() => setActiveClass(c)}
        className={`px-4 py-2 rounded-2xl border text-sm font-semibold transition-all
          ${activeClass?.id === c.id
            ? 'bg-primary text-primary-content border-primary shadow-md'
            : 'bg-base-100 border-base-200 hover:border-primary/30'}`}>
        {/* Anarana + salle mba hanavahana raha mitovy anarana */}
        <span>{c.name}</span>
        {c.room && (
          <span className={`ml-1.5 text-xs font-normal opacity-70`}>
            · {c.room}
          </span>
        )}
        {/* Badge élèves */}
        {c.students_count !== undefined && (
          <span className={`ml-1.5 badge badge-xs
            ${activeClass?.id === c.id ? 'badge-primary-content' : 'badge-ghost'}`}>
            {c.students_count}
          </span>
        )}
      </button>
    ))}
  </div>
)}

      {/* ── Navigation date ───────────────────────────────────────────────── */}
      <div className="flex items-center gap-3">
        <button onClick={prevDay} className="btn btn-ghost btn-sm btn-circle">
          <ChevronLeftIcon className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-2 flex-1">
          <input type="date" className="input input-bordered input-sm"
            value={date} onChange={e => setDate(e.target.value)} />
          {isToday && <span className="badge badge-primary badge-sm">Aujourd'hui</span>}
        </div>
        <button onClick={nextDay} disabled={isToday} className="btn btn-ghost btn-sm btn-circle">
          <ChevronRightIcon className="h-4 w-4" />
        </button>
        <button onClick={fetchAbsences} className="btn btn-ghost btn-sm">
          <ArrowPathIcon className="h-4 w-4" />
        </button>
      </div>

      {/* ── Stats du jour ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label:'Présents',       value:totalPresents, color:'text-success', bg:'bg-success/10' },
          { label:'Absents',        value:totalAbsents,  color:'text-error',   bg:'bg-error/10'   },
          { label:'Total élèves',   value:totalStudents, color:'text-primary', bg:'bg-primary/10' },
          { label:'Taux présence',  value:`${tauxPresence}%`,
            color: tauxPresence >= 80 ? 'text-success' : tauxPresence >= 60 ? 'text-warning' : 'text-error',
            bg: tauxPresence >= 80 ? 'bg-success/10' : tauxPresence >= 60 ? 'bg-warning/10' : 'bg-error/10' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`card border border-base-200 shadow-sm p-4 ${bg}`}>
            <p className={`text-3xl font-extrabold ${color}`}>{value}</p>
            <p className="text-xs text-base-content/50 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* ── Barre de présence ────────────────────────────────────────────── */}
      {totalStudents > 0 && (
        <div>
          <div className="flex justify-between text-xs text-base-content/50 mb-1">
            <span>Taux de présence</span>
            <span className="font-bold">{tauxPresence}%</span>
          </div>
          <div className="h-3 bg-base-200 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${tauxPresence}%`,
                backgroundColor: tauxPresence >= 80
                  ? 'oklch(var(--su))'
                  : tauxPresence >= 60
                    ? 'oklch(var(--wa))'
                    : 'oklch(var(--er))',
              }}
            />
          </div>
        </div>
      )}

      {/* ── Liste absents du jour ─────────────────────────────────────────── */}
      <div className="card bg-base-100 border border-base-200 shadow-sm">
        <div className="card-body p-5">
          <h2 className="font-extrabold mb-4 flex items-center gap-2">
            <ExclamationTriangleIcon className="h-4 w-4 text-error" />
            Absents — {new Date(date).toLocaleDateString('fr-FR', {
              weekday:'long', day:'numeric', month:'long'
            })}
            <span className="badge badge-error badge-sm ml-1">{totalAbsents}</span>
          </h2>

          {loadingAbs ? (
            <div className="flex justify-center py-6">
              <span className="loading loading-spinner loading-md text-primary" />
            </div>
          ) : absences.length === 0 ? (
            <div className="flex flex-col items-center py-8 gap-2 text-success">
              <CheckCircleIcon className="h-10 w-10" />
              <p className="font-semibold">
                {totalStudents === 0
                  ? 'Aucune fiche enregistrée pour ce jour'
                  : 'Tous les élèves sont présents 🎉'}
              </p>
              {totalStudents === 0 && (
                <button onClick={() => setShowFiche(true)} className="btn btn-primary btn-sm mt-2">
                  Faire l'appel maintenant
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {absences.map(a => (
                <div key={a.id}
                  className={`flex items-center gap-3 p-3 rounded-xl border
                    ${a.justified ? 'bg-success/5 border-success/20' : 'bg-error/5 border-error/20'}`}>
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-extrabold shrink-0
                    ${a.justified ? 'bg-success/15 text-success' : 'bg-error/15 text-error'}`}>
                    {a.student?.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm">{a.student?.name}</p>
                    <p className="text-xs text-base-content/40">
                      {a.student?.matricule}
                      {a.justification ? ` · ${a.justification}` : ''}
                    </p>
                  </div>
                  {a.justified
                    ? <span className="badge badge-success badge-xs shrink-0">Justifiée</span>
                    : <span className="badge badge-error badge-xs shrink-0">Non justifiée</span>
                  }
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Modal fiche présence ──────────────────────────────────────────── */}
      {showFiche && activeClass && (
        <FichePresence
          classe={activeClass}
          date={date}
          onClose={() => setShowFiche(false)}
          onSaved={() => { setShowFiche(false); fetchAbsences(); }}
        />
      )}
    </div>
  );
}
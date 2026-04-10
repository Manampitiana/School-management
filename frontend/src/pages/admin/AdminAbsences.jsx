import {
  MagnifyingGlassIcon, PlusIcon, XMarkIcon, CheckCircleIcon,
  ExclamationTriangleIcon, CalendarDaysIcon,
  ArrowPathIcon, TrashIcon, PencilSquareIcon,
  ClipboardDocumentListIcon, SunIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import axiosClient from '../../services/axios';
import { useCallback, useEffect, useState } from 'react';

const PERIOD_OPTS = [
  { value:'journee',    label:'Journée entière' },
  { value:'matin',      label:'Matin'           },
  { value:'apres-midi', label:'Après-midi'      },
  { value:'heure',      label:'Par heure'       },
];
const PERIOD_BADGE = {
  journee:    'badge-error',
  matin:      'badge-warning',
  'apres-midi':'badge-warning',
  heure:      'badge-info',
};
const TODAY = new Date().toISOString().slice(0, 10);
const TODAY_LABEL = new Date().toLocaleDateString('fr-FR', {
  weekday:'long', day:'numeric', month:'long', year:'numeric'
});

// ── Modal Marquer absence ─────────────────────────────────────────────────────
function AbsenceModal({ classes, onClose, onSaved }) {
  const [classId,  setClassId]  = useState('');
  const [students, setStudents] = useState([]);
  const [selected, setSelected] = useState([]);
  const [date,     setDate]     = useState(TODAY);
  const [period,   setPeriod]   = useState('journee');
  const [loading,  setLoading]  = useState(false);
  const [loadingSt,setLoadingSt]= useState(false);

  useEffect(() => {
    if (!classId) { setStudents([]); return; }
    setLoadingSt(true);
    axiosClient.get(`/students?class_id=${classId}&per_page=200`)
      .then(({ data }) => setStudents(data.data ?? data))
      .catch(() => toast.error('Erreur chargement élèves'))
      .finally(() => setLoadingSt(false));
  }, [classId]);

  const toggle    = (id) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  const selectAll = () => setSelected(students.map(s => s.id));
  const clearAll  = () => setSelected([]);

  const handleSubmit = async () => {
    if (!classId || !date || selected.length === 0)
      return toast.error('Sélectionnez une classe, une date et au moins 1 élève');
    setLoading(true);
    try {
      await axiosClient.post('/absences/bulk', { class_id: classId, date, period, absences: selected });
      toast.success(`${selected.length} absence(s) enregistrée(s)`);
      onSaved();
    } catch { toast.error("Erreur lors de l'enregistrement"); }
    finally { setLoading(false); }
  };

  return (
    <div className="modal modal-open">
      <div className="modal-box max-w-lg">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-extrabold text-lg flex items-center gap-2">
            <ClipboardDocumentListIcon className="h-5 w-5 text-primary" />
            Fiche de présence
          </h3>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-circle">
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="form-control">
            <label className="label py-1"><span className="label-text font-semibold text-sm">Classe *</span></label>
            <select className="select select-bordered select-sm" value={classId} onChange={e => setClassId(e.target.value)}>
              <option value="">Choisir...</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="form-control">
            <label className="label py-1"><span className="label-text font-semibold text-sm">Date *</span></label>
            <input type="date" className="input input-bordered input-sm" value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div className="form-control col-span-2">
            <label className="label py-1"><span className="label-text font-semibold text-sm">Période</span></label>
            <div className="flex gap-2 flex-wrap">
              {PERIOD_OPTS.map(p => (
                <button key={p.value} onClick={() => setPeriod(p.value)}
                  className={`btn btn-xs rounded-full ${period === p.value ? 'btn-primary' : 'btn-ghost border border-base-300'}`}>
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        {loadingSt ? (
          <div className="flex justify-center py-8"><span className="loading loading-spinner loading-md text-primary" /></div>
        ) : students.length > 0 ? (
          <>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-base-content/70">
                {students.length} élèves — {selected.length} sélectionné(s)
              </p>
              <div className="flex gap-1">
                <button onClick={selectAll} className="btn btn-xs btn-ghost text-error">Tous absents</button>
                <button onClick={clearAll}  className="btn btn-xs btn-ghost">Effacer</button>
              </div>
            </div>
            <div className="border border-base-200 rounded-xl overflow-hidden max-h-64 overflow-y-auto">
              {students.map((s, i) => (
                <label key={s.id}
                  className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-base-200/50 transition-colors
                    ${i < students.length - 1 ? 'border-b border-base-200' : ''}
                    ${selected.includes(s.id) ? 'bg-error/5' : ''}`}>
                  <input type="checkbox" className="checkbox checkbox-error checkbox-sm"
                    checked={selected.includes(s.id)} onChange={() => toggle(s.id)} />
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{s.name}</p>
                    <p className="text-xs text-base-content/40">{s.matricule}</p>
                  </div>
                  {selected.includes(s.id) && <span className="badge badge-error badge-xs">Absent</span>}
                </label>
              ))}
            </div>
          </>
        ) : classId ? (
          <p className="text-center py-8 text-base-content/30 text-sm">Aucun élève dans cette classe</p>
        ) : (
          <p className="text-center py-8 text-base-content/30 text-sm">Sélectionnez une classe</p>
        )}
        <div className="modal-action mt-4">
          <button onClick={onClose} className="btn btn-ghost">Annuler</button>
          <button onClick={handleSubmit} disabled={loading || selected.length === 0} className="btn btn-primary gap-2">
            {loading ? <span className="loading loading-spinner loading-xs" /> : <CheckCircleIcon className="h-4 w-4" />}
            Enregistrer {selected.length > 0 ? `(${selected.length})` : ''}
          </button>
        </div>
      </div>
      <div className="modal-backdrop" onClick={onClose} />
    </div>
  );
}

// ── Modal Justifier ───────────────────────────────────────────────────────────
function JustifyModal({ absence, onClose, onSaved }) {
  const [justified,     setJustified]     = useState(absence.justified);
  const [justification, setJustification] = useState(absence.justification ?? '');
  const [loading,       setLoading]       = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await axiosClient.put(`/absences/${absence.id}`, { justified, justification });
      toast.success('Absence mise à jour');
      onSaved();
    } catch { toast.error('Erreur'); }
    finally { setLoading(false); }
  };

  return (
    <div className="modal modal-open">
      <div className="modal-box max-w-sm">
        <h3 className="font-extrabold text-lg mb-4">Modifier l'absence</h3>
        <p className="text-sm text-base-content/60 mb-4">
          {absence.student?.name} — {new Date(absence.date).toLocaleDateString('fr-FR')}
        </p>
        <div className="form-control mb-3">
          <label className="label cursor-pointer justify-start gap-3">
            <input type="checkbox" className="toggle toggle-success toggle-sm"
              checked={justified} onChange={e => setJustified(e.target.checked)} />
            <span className="label-text font-semibold">Absence justifiée</span>
          </label>
        </div>
        {justified && (
          <div className="form-control">
            <label className="label py-1"><span className="label-text text-sm">Motif</span></label>
            <input type="text" className="input input-bordered input-sm" placeholder="Maladie, voyage, etc."
              value={justification} onChange={e => setJustification(e.target.value)} />
          </div>
        )}
        <div className="modal-action">
          <button onClick={onClose} className="btn btn-ghost btn-sm">Annuler</button>
          <button onClick={handleSubmit} disabled={loading} className="btn btn-primary btn-sm">
            {loading ? <span className="loading loading-spinner loading-xs" /> : 'Enregistrer'}
          </button>
        </div>
      </div>
      <div className="modal-backdrop" onClick={onClose} />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
export default function AdminAbsences() {
  const [absences,     setAbsences]     = useState([]);
  const [todayAbs,     setTodayAbs]     = useState([]);
  const [classes,      setClasses]      = useState([]);
  const [meta,         setMeta]         = useState({});
  const [loading,      setLoading]      = useState(true);
  const [loadingToday, setLoadingToday] = useState(true);

  const [showModal,    setShowModal]    = useState(false);
  const [justifyModal, setJustifyModal] = useState(null);

  const [search,      setSearch]      = useState('');
  const [filterClass, setFilterClass] = useState('');
  const [filterJust,  setFilterJust]  = useState('');
  const [filterDate,  setFilterDate]  = useState('');
  const [page,        setPage]        = useState(1);

  const fetchClasses = useCallback(async () => {
    const { data } = await axiosClient.get('/classes?per_page=200');
    setClasses(data.data ?? data);
  }, []);

  // ── Absences aujourd'hui (séparé) ─────────────────────────────────────────
  const fetchToday = useCallback(async () => {
    setLoadingToday(true);
    try {
      const { data } = await axiosClient.get('/absences', { params: { date: TODAY, per_page: 200 } });
      setTodayAbs(data.data ?? data);
    } catch { /* silencieux */ }
    finally { setLoadingToday(false); }
  }, []);

  const fetchAbsences = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page };
      if (filterClass) params.class_id  = filterClass;
      if (filterJust !== '') params.justified = filterJust;
      if (filterDate)  params.date      = filterDate;
      const { data } = await axiosClient.get('/absences', { params });
      setAbsences(data.data ?? data);
      setMeta(data.meta ?? {});
    } catch { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  }, [filterClass, filterJust, filterDate, page]);

  useEffect(() => { fetchClasses(); fetchToday(); }, [fetchClasses, fetchToday]);
  useEffect(() => { fetchAbsences(); }, [fetchAbsences]);

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette absence ?')) return;
    await axiosClient.delete(`/absences/${id}`);
    toast.success('Absence supprimée');
    fetchAbsences();
    fetchToday();
  };

  const onSavedModal = () => { setShowModal(false); fetchAbsences(); fetchToday(); };
  const onSavedJustify = () => { setJustifyModal(null); fetchAbsences(); fetchToday(); };

  const filtered   = search
    ? absences.filter(a =>
        a.student?.name?.toLowerCase().includes(search.toLowerCase()) ||
        a.student?.matricule?.toLowerCase().includes(search.toLowerCase())
      )
    : absences;

  const totalPages  = meta.last_page ?? 1;
  const todayUnjust = todayAbs.filter(a => !a.justified).length;
  const todayJust   = todayAbs.filter(a =>  a.justified).length;

  // Grouper par classe pour aujourd'hui
  const todayByClass = todayAbs.reduce((acc, a) => {
    const cls = a.student?.classe?.name ?? 'Sans classe';
    if (!acc[cls]) acc[cls] = [];
    acc[cls].push(a);
    return acc;
  }, {});

  return (
    <div className="p-4 lg:p-6 space-y-5">

      {/* ── Header ───────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Absences</h1>
          <p className="text-sm text-base-content/50">Gestion des présences et absences</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary btn-sm gap-1">
          <PlusIcon className="h-4 w-4" /> Marquer absence
        </button>
      </div>

      {/* ════════════════════════════════════════════════════════════════════
          🌅 SECTION AUJOURD'HUI
      ════════════════════════════════════════════════════════════════════ */}
      <div className="card bg-base-100 border border-base-200 shadow-sm">
        <div className="card-body p-5">

          {/* Header */}
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-warning/15 flex items-center justify-center shrink-0">
                <SunIcon className="h-5 w-5 text-warning" />
              </div>
              <div>
                <h2 className="font-extrabold text-base-content leading-tight">
                  Absences du jour
                </h2>
                <p className="text-xs text-base-content/40 capitalize">{TODAY_LABEL}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {todayAbs.length > 0 && (
                <div className="flex gap-1.5">
                  <span className="badge badge-error font-bold gap-1">
                    <ExclamationTriangleIcon className="h-3 w-3" />
                    {todayUnjust} non justifiée{todayUnjust > 1 ? 's' : ''}
                  </span>
                  {todayJust > 0 && (
                    <span className="badge badge-success font-bold gap-1">
                      <CheckCircleIcon className="h-3 w-3" />
                      {todayJust} justifiée{todayJust > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              )}
              <button onClick={fetchToday} className="btn btn-ghost btn-xs btn-circle">
                <ArrowPathIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Contenu */}
          {loadingToday ? (
            <div className="flex justify-center py-8">
              <span className="loading loading-spinner loading-md text-primary" />
            </div>

          ) : todayAbs.length === 0 ? (
            <div className="flex items-center gap-3 mt-3 p-4 bg-success/5 rounded-xl border border-success/20">
              <CheckCircleIcon className="h-9 w-9 text-success shrink-0" />
              <div>
                <p className="font-bold text-success">Aucune absence aujourd'hui 🎉</p>
                <p className="text-xs text-base-content/40">Tous les élèves sont présents</p>
              </div>
            </div>

          ) : (
            <div className="mt-3 space-y-4">
              {Object.entries(todayByClass)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([className, group]) => (
                  <div key={className}>
                    {/* Label classe */}
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-bold text-base-content/40 uppercase tracking-widest">
                        {className}
                      </span>
                      <span className="badge badge-ghost badge-xs">{group.length} absent(s)</span>
                      <div className="flex-1 h-px bg-base-200" />
                    </div>

                    {/* Grille élèves */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
                      {group.map(a => (
                        <div key={a.id}
                          className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition-all hover:shadow-sm
                            ${a.justified
                              ? 'bg-success/5 border-success/20'
                              : 'bg-error/5 border-error/20'}`}>

                          {/* Avatar initiale */}
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0
                            ${a.justified ? 'bg-success/20 text-success' : 'bg-error/20 text-error'}`}>
                            {a.student?.name?.charAt(0)?.toUpperCase()}
                          </div>

                          {/* Infos */}
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm truncate leading-tight">
                              {a.student?.name}
                            </p>
                            <div className="flex items-center gap-1 mt-0.5">
                              <span className={`badge badge-xs ${PERIOD_BADGE[a.period] ?? 'badge-ghost'}`}>
                                {PERIOD_OPTS.find(p => p.value === a.period)?.label ?? a.period}
                              </span>
                              {a.justified
                                ? <span className="badge badge-xs badge-success">✓ Justifiée</span>
                                : <span className="badge badge-xs badge-error">✗ Non justifiée</span>
                              }
                            </div>
                          </div>

                          {/* Bouton modifier */}
                          <button onClick={() => setJustifyModal(a)}
                            className="btn btn-ghost btn-xs shrink-0" title="Modifier">
                            <PencilSquareIcon className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

              {/* Lien vers historique filtré aujourd'hui */}
              <div className="flex justify-end pt-1">
                <button
                  onClick={() => { setFilterDate(TODAY); setFilterClass(''); setFilterJust(''); setSearch(''); setPage(1); }}
                  className="btn btn-ghost btn-xs text-primary">
                  Voir dans l'historique →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Filtres historique ────────────────────────────────────────────── */}
      <div className="card bg-base-100 border border-base-200 shadow-sm">
        <div className="card-body p-4">
          <p className="text-xs font-bold text-base-content/40 uppercase tracking-wide mb-3">
            Historique complet
          </p>
          <div className="flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-44">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-base-content/30" />
              <input type="text" placeholder="Rechercher élève..."
                className="input input-bordered input-sm pl-9 w-full"
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select className="select select-bordered select-sm" value={filterClass}
              onChange={e => { setFilterClass(e.target.value); setPage(1); }}>
              <option value="">Toutes classes</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select className="select select-bordered select-sm" value={filterJust}
              onChange={e => { setFilterJust(e.target.value); setPage(1); }}>
              <option value="">Tous statuts</option>
              <option value="false">Non justifiées</option>
              <option value="true">Justifiées</option>
            </select>
            <input type="date" className="input input-bordered input-sm"
              value={filterDate} onChange={e => { setFilterDate(e.target.value); setPage(1); }} />
            <button onClick={() => { setFilterClass(''); setFilterJust(''); setFilterDate(''); setSearch(''); setPage(1); }}
              className="btn btn-ghost btn-sm gap-1">
              <XMarkIcon className="h-4 w-4" /> Reset
            </button>
            <button onClick={fetchAbsences} className="btn btn-ghost btn-sm">
              <ArrowPathIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Table historique ─────────────────────────────────────────────── */}
      <div className="card bg-base-100 border border-base-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-16">
            <span className="loading loading-spinner loading-lg text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center py-16 gap-3 text-base-content/30">
            <CalendarDaysIcon className="h-12 w-12" />
            <p className="font-semibold">Aucune absence trouvée</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead>
                <tr className="bg-base-200/50 text-xs uppercase tracking-wide">
                  <th>Élève</th><th>Classe</th><th>Date</th>
                  <th>Période</th><th>Statut</th><th>Motif</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(a => (
                  <tr key={a.id}
                    className={`hover:bg-base-200/30 transition-colors
                      ${a.date === TODAY ? 'bg-warning/5 border-l-2 border-l-warning' : ''}`}>
                    <td>
                      <div className="flex items-center gap-2">
                        {/* ✅ Badge "Auj." si absence aujourd'hui */}
                        {a.date === TODAY && (
                          <span className="badge badge-warning badge-xs font-bold shrink-0">Auj.</span>
                        )}
                        <div>
                          <p className="font-semibold text-sm">{a.student?.name}</p>
                          <p className="text-xs text-base-content/40">{a.student?.matricule}</p>
                        </div>
                      </div>
                    </td>
                    <td className="text-sm">{a.student?.classe?.name ?? '—'}</td>
                    <td className="text-sm whitespace-nowrap">
                      {new Date(a.date).toLocaleDateString('fr-FR')}
                    </td>
                    <td>
                      <span className={`badge badge-sm ${PERIOD_BADGE[a.period] ?? 'badge-ghost'}`}>
                        {PERIOD_OPTS.find(p => p.value === a.period)?.label ?? a.period}
                      </span>
                    </td>
                    <td>
                      {a.justified
                        ? <span className="badge badge-success badge-sm gap-1"><CheckCircleIcon className="h-3 w-3" /> Justifiée</span>
                        : <span className="badge badge-error badge-sm gap-1"><ExclamationTriangleIcon className="h-3 w-3" /> Non justifiée</span>
                      }
                    </td>
                    <td className="text-xs text-base-content/60 max-w-32 truncate">
                      {a.justification ?? '—'}
                    </td>
                    <td className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => setJustifyModal(a)} className="btn btn-ghost btn-xs" title="Modifier">
                          <PencilSquareIcon className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => handleDelete(a.id)} className="btn btn-ghost btn-xs text-error" title="Supprimer">
                          <TrashIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 py-4 border-t border-base-200">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn btn-ghost btn-sm">‹</button>
            <span className="text-sm text-base-content/60">Page {page} / {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn btn-ghost btn-sm">›</button>
          </div>
        )}
      </div>

      {showModal    && <AbsenceModal classes={classes} onClose={() => setShowModal(false)} onSaved={onSavedModal} />}
      {justifyModal && <JustifyModal absence={justifyModal} onClose={() => setJustifyModal(null)} onSaved={onSavedJustify} />}
    </div>
  );
}
import React, { useState, useEffect, useMemo } from 'react';
import axiosClient from '../../services/axios';
import toast from 'react-hot-toast';
import {
  AcademicCapIcon,
  TrashIcon,
  XMarkIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  TableCellsIcon,
  EyeIcon,
  ShieldExclamationIcon,
  UserIcon,
} from '@heroicons/react/24/outline';

const TYPES = ['Devoir', 'Examen', 'Interro', 'Oral', 'TP'];
const TERMS = ['T1', 'T2', 'T3'];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getGradeColor(score, max = 20) {
  const pct = (score / max) * 100;
  if (pct >= 80) return { text: 'text-success', bg: 'bg-success/15', border: 'border-success/30', bar: 'bg-success' };
  if (pct >= 70) return { text: 'text-info',    bg: 'bg-info/15',    border: 'border-info/30',    bar: 'bg-info'    };
  if (pct >= 50) return { text: 'text-warning', bg: 'bg-warning/15', border: 'border-warning/30', bar: 'bg-warning' };
  return               { text: 'text-error',   bg: 'bg-error/15',   border: 'border-error/30',   bar: 'bg-error'   };
}

function typeBadge(type) {
  const map = {
    Devoir:'badge-primary', Examen:'badge-error',
    Interro:'badge-warning', Oral:'badge-success', TP:'badge-info',
  };
  return map[type] || 'badge-ghost';
}

// ─── Page AdminGrades — Read + Delete only ────────────────────────────────────
export default function AdminGrades() {
  const [grades,        setGrades]        = useState([]);
  const [classes,       setClasses]       = useState([]);
  const [teachers,      setTeachers]      = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting,      setDeleting]      = useState(false);

  // Filtres
  const [search,        setSearch]        = useState('');
  const [filterClass,   setFilterClass]   = useState('');
  const [filterTeacher, setFilterTeacher] = useState('');
  const [filterTerm,    setFilterTerm]    = useState('');
  const [filterType,    setFilterType]    = useState('');

  // ── Fetch référentiels ─────────────────────────────────────────────────────
  useEffect(() => {
    Promise.all([
      axiosClient.get('/classes'),
      axiosClient.get('/teachers'),
    ]).then(([cRes, tRes]) => {
      setClasses(Array.isArray(cRes.data)  ? cRes.data  : []);
      setTeachers(Array.isArray(tRes.data) ? tRes.data  : []);
    }).catch(() => toast.error('Erreur de chargement'));
  }, []);

  // ── Fetch grades (filtres backend) ────────────────────────────────────────
  useEffect(() => {
    setLoading(true);
    const params = {};
    if (filterClass)   params.class_id   = filterClass;
    if (filterTeacher) params.teacher_id = filterTeacher;
    if (filterTerm)    params.term       = filterTerm;
    if (filterType)    params.type       = filterType;

    axiosClient.get('/grades', { params })
      .then(({ data }) => setGrades(Array.isArray(data) ? data : []))
      .catch(() => toast.error('Erreur de chargement'))
      .finally(() => setLoading(false));
  }, [filterClass, filterTeacher, filterTerm, filterType]);

  // ── Filtrage client (search) ───────────────────────────────────────────────
  const filtered = useMemo(() => {
    if (!search) return grades;
    const q = search.toLowerCase();
    return grades.filter(g =>
      g.student?.name?.toLowerCase().includes(q) ||
      g.subject?.toLowerCase().includes(q) ||
      g.title?.toLowerCase().includes(q) ||
      g.student?.matricule?.toLowerCase().includes(q) ||
      g.teacher?.name?.toLowerCase().includes(q)
    );
  }, [grades, search]);

  // ── Stats ──────────────────────────────────────────────────────────────────
  const avgGlobal = useMemo(() => {
    if (!filtered.length) return null;
    const total = filtered.reduce((a, g) => a + g.score * g.coefficient, 0);
    const coef  = filtered.reduce((a, g) => a + g.coefficient, 0);
    return coef ? (total / coef).toFixed(2) : null;
  }, [filtered]);

  const bestScore  = filtered.length ? Math.max(...filtered.map(g => g.score)) : null;
  const worstScore = filtered.length ? Math.min(...filtered.map(g => g.score)) : null;

  // ── Delete (admin only — correction erreur) ────────────────────────────────
  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await axiosClient.delete(`/grades/${id}`);
      setGrades(prev => prev.filter(g => g.id !== id));
      toast.success('Note supprimée');
      setDeleteConfirm(null);
    } catch {
      toast.error('Erreur lors de la suppression');
    } finally {
      setDeleting(false);
    }
  };

  const resetFilters = () => {
    setSearch(''); setFilterClass(''); setFilterTeacher('');
    setFilterTerm(''); setFilterType('');
  };
  const hasFilters = search || filterClass || filterTeacher || filterTerm || filterType;

  return (
    <div className="p-4 lg:p-6 space-y-5">

      {/* ── Header ────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <AcademicCapIcon className="h-7 w-7 text-primary" />
            Suivi des Notes
          </h1>
          <p className="text-base-content/50 text-sm mt-0.5">
            Supervision — les enseignants gèrent leurs propres notes
          </p>
        </div>
        {/* ✅ Pas de bouton Add/Bulk — admin ne saisit pas */}
        <div className="alert alert-info py-2 px-4 text-xs shrink-0 max-w-xs">
          <EyeIcon className="h-4 w-4 shrink-0" />
          <span>Lecture seule · Suppression si erreur uniquement</span>
        </div>
      </div>

      {/* ── Stats 4 cards ─────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="card bg-base-100 shadow-sm border border-base-200">
          <div className="card-body p-4">
            <p className="text-xs text-base-content/40 font-medium">Total notes</p>
            <p className="text-3xl font-extrabold text-primary">{filtered.length}</p>
            {grades.length !== filtered.length && (
              <p className="text-xs text-base-content/30">sur {grades.length}</p>
            )}
          </div>
        </div>
        <div className="card bg-base-100 shadow-sm border border-base-200">
          <div className="card-body p-4">
            <p className="text-xs text-base-content/40 font-medium">Moyenne générale</p>
            {avgGlobal ? (
              <p className={`text-3xl font-extrabold ${parseFloat(avgGlobal) >= 10 ? 'text-success' : 'text-error'}`}>
                {avgGlobal}
              </p>
            ) : <p className="text-3xl font-extrabold text-base-content/20">—</p>}
          </div>
        </div>
        <div className="card bg-base-100 shadow-sm border border-base-200">
          <div className="card-body p-4">
            <p className="text-xs text-base-content/40 font-medium">Meilleure note</p>
            <p className="text-3xl font-extrabold text-success">{bestScore ?? '—'}</p>
          </div>
        </div>
        <div className="card bg-base-100 shadow-sm border border-base-200">
          <div className="card-body p-4">
            <p className="text-xs text-base-content/40 font-medium">Note la plus basse</p>
            <p className="text-3xl font-extrabold text-error">{worstScore ?? '—'}</p>
          </div>
        </div>
      </div>

      {/* ── Filtres ───────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-2 items-center">
        {/* Search */}
        <label className="input input-bordered input-sm flex items-center gap-2 focus-within:input-primary flex-1 min-w-48">
          <MagnifyingGlassIcon className="h-4 w-4 opacity-40 shrink-0" />
          <input
            type="text"
            placeholder="Élève, matière, enseignant..."
            className="grow"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch('')}>
              <XMarkIcon className="h-4 w-4 opacity-40 hover:opacity-100" />
            </button>
          )}
        </label>

        {/* Filtre classe */}
        <select
          className="select select-bordered select-sm focus:select-primary"
          value={filterClass}
          onChange={e => setFilterClass(e.target.value)}
        >
          <option value="">Toutes classes</option>
          {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>

        {/* Filtre enseignant — ✅ Admin peut filtrer par teacher */}
        <select
          className="select select-bordered select-sm focus:select-primary"
          value={filterTeacher}
          onChange={e => setFilterTeacher(e.target.value)}
        >
          <option value="">Tous enseignants</option>
          {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>

        {/* Filtre trimestre */}
        <select
          className="select select-bordered select-sm focus:select-primary"
          value={filterTerm}
          onChange={e => setFilterTerm(e.target.value)}
        >
          <option value="">Tous trimestres</option>
          {TERMS.map(t => <option key={t} value={t}>{t}</option>)}
        </select>

        {/* Filtre type */}
        <select
          className="select select-bordered select-sm focus:select-primary"
          value={filterType}
          onChange={e => setFilterType(e.target.value)}
        >
          <option value="">Tous types</option>
          {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>

        {hasFilters && (
          <button onClick={resetFilters} className="btn btn-ghost btn-sm gap-1 text-base-content/50">
            <XMarkIcon className="h-4 w-4" /> Reset
          </button>
        )}
      </div>

      {/* ── Tableau — Read + Delete only ──────────────────────── */}
      <div className="card bg-base-100 shadow-sm border border-base-200 overflow-hidden">
        <div className="card-body p-0">

          <div className="flex items-center justify-between gap-3 p-4 border-b border-base-200">
            <h2 className="font-bold flex items-center gap-2">
              <AcademicCapIcon className="h-5 w-5 text-primary" />
              Notes
              <span className="badge badge-ghost badge-sm">{filtered.length}</span>
            </h2>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex justify-center py-16">
                <span className="loading loading-spinner loading-md text-primary" />
              </div>
            ) : (
              <table className="table table-zebra w-full">
                <thead>
                  <tr className="bg-base-200/60 text-base-content/60 text-xs uppercase tracking-wider">
                    <th>Élève</th>
                    <th>Matière / Évaluation</th>
                    <th className="hidden sm:table-cell">Type</th>
                    <th>Note</th>
                    <th className="hidden sm:table-cell">Coef.</th>
                    {/* ✅ Admin voit l'enseignant — teacher ne voit pas ce champ */}
                    <th className="hidden md:table-cell">Enseignant</th>
                    <th className="hidden lg:table-cell">Date</th>
                    <th className="hidden md:table-cell">Trim.</th>
                    {/* ✅ Delete seulement — pas de Edit */}
                    <th className="w-16 text-right">Suppr.</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="text-center py-16 text-base-content/40">
                        <AcademicCapIcon className="h-12 w-12 mx-auto mb-3 opacity-30" />
                        <p className="font-medium">Aucune note trouvée</p>
                        {hasFilters && (
                          <button onClick={resetFilters} className="btn btn-ghost btn-sm mt-2">
                            Réinitialiser les filtres
                          </button>
                        )}
                      </td>
                    </tr>
                  ) : (
                    filtered.map(g => {
                      const c = getGradeColor(g.score, g.max_score);
                      return (
                        <tr key={g.id} className="hover:bg-base-200/30 transition-colors group">

                          {/* Élève */}
                          <td>
                            <div>
                              <p className="font-semibold text-sm">{g.student?.name || '—'}</p>
                              <p className="text-xs text-base-content/40 font-mono">{g.student?.matricule}</p>
                              <p className="text-xs text-base-content/40 font-mono">{g.student?.classe?.name}</p>
                            </div>
                          </td>

                          {/* Matière */}
                          <td>
                            <div>
                              <p className="font-semibold text-sm">{g.subject}</p>
                              <p className="text-xs text-base-content/40">{g.title}</p>
                              {g.comment && (
                                <p className="text-xs text-base-content/30 italic truncate max-w-[160px]">
                                  {g.comment}
                                </p>
                              )}
                            </div>
                          </td>

                          {/* Type */}
                          <td className="hidden sm:table-cell">
                            <span className={`badge badge-sm ${typeBadge(g.type)}`}>{g.type}</span>
                          </td>

                          {/* Note */}
                          <td>
                            <div className="flex items-center gap-2">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${c.bg} ${c.text} border ${c.border}`}>
                                {g.score}
                              </div>
                              <div className="hidden lg:block w-12">
                                <div className="h-1.5 bg-base-200 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${c.bar}`}
                                    style={{ width: `${(g.score / g.max_score) * 100}%` }}
                                  />
                                </div>
                                <p className="text-xs text-base-content/30 mt-0.5">/{g.max_score}</p>
                              </div>
                            </div>
                          </td>

                          {/* Coef */}
                          <td className="hidden sm:table-cell">
                            <span className="badge badge-outline badge-sm">×{g.coefficient}</span>
                          </td>

                          {/* Enseignant — visible admin seulement */}
                          <td className="hidden md:table-cell">
                            <div className="flex items-center gap-1.5">
                              <div className="w-6 h-6 rounded-lg bg-base-200 flex items-center justify-center shrink-0">
                                <UserIcon className="h-3.5 w-3.5 text-base-content/40" />
                              </div>
                              <span className="text-sm text-base-content/70 truncate max-w-[120px]">
                                {g.teacher?.name || <span className="text-base-content/30 italic">Non assigné</span>}
                              </span>
                            </div>
                          </td>

                          {/* Date */}
                          <td className="hidden lg:table-cell text-sm text-base-content/50">
                            {g.date ? new Date(g.date).toLocaleDateString('fr-FR') : '—'}
                          </td>

                          {/* Trimestre */}
                          <td className="hidden md:table-cell">
                            <span className="badge badge-ghost badge-sm">{g.term}</span>
                          </td>

                          {/* ✅ Delete seulement — pas de Edit button */}
                          <td>
                            <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => setDeleteConfirm(g)}
                                className="btn btn-ghost btn-xs text-error tooltip"
                                data-tip="Supprimer (erreur)"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            )}
          </div>

          {filtered.length > 0 && (
            <div className="px-4 py-2 border-t border-base-200 text-xs text-base-content/40 flex items-center justify-between">
              <span>
                {filtered.length} note{filtered.length > 1 ? 's' : ''} affichée{filtered.length > 1 ? 's' : ''}
                {grades.length !== filtered.length && ` sur ${grades.length}`}
              </span>
              {/* Rappel rôle */}
              <span className="flex items-center gap-1 text-base-content/30">
                <ShieldExclamationIcon className="h-3.5 w-3.5" />
                Saisie par les enseignants uniquement
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ── Delete confirm ─────────────────────────────────────── */}
      {deleteConfirm && (
        <dialog open className="modal modal-open">
          <div className="modal-box max-w-sm">
            <div className="flex flex-col items-center text-center gap-3 py-2">
              <div className="p-3 bg-error/10 rounded-full">
                <TrashIcon className="h-8 w-8 text-error" />
              </div>
              <h3 className="font-bold text-lg">Supprimer cette note ?</h3>
              <div className="text-sm text-base-content/60 space-y-1">
                <p><strong>{deleteConfirm.student?.name}</strong></p>
                <p>{deleteConfirm.subject} — {deleteConfirm.title}</p>
                <p className="font-bold text-base">
                  {deleteConfirm.score}/{deleteConfirm.max_score} · {deleteConfirm.term}
                </p>
                {deleteConfirm.teacher?.name && (
                  <p className="text-xs text-base-content/40">
                    Saisie par {deleteConfirm.teacher.name}
                  </p>
                )}
              </div>
              {/* Avertissement */}
              <div className="alert alert-warning py-2 text-xs">
                <ShieldExclamationIcon className="h-4 w-4 shrink-0" />
                Cette action est irréversible. À utiliser uniquement en cas d'erreur.
              </div>
            </div>
            <div className="modal-action justify-center gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="btn btn-ghost"
                disabled={deleting}
              >
                Annuler
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm.id)}
                className={`btn btn-error gap-2 ${deleting ? 'loading' : ''}`}
                disabled={deleting}
              >
                {!deleting && <TrashIcon className="h-4 w-4" />}
                {deleting ? 'Suppression...' : 'Supprimer'}
              </button>
            </div>
          </div>
          <div className="modal-backdrop bg-black/40" onClick={() => !deleting && setDeleteConfirm(null)} />
        </dialog>
      )}
    </div>
  );
}
// parents/ChildrenGrades.jsx
import React, { useEffect, useState, useMemo } from "react";
import toast from "react-hot-toast";
import axiosClient from "../../services/axios";
import {
  AcademicCapIcon,
  ChartBarIcon,
  FunnelIcon,
  BookOpenIcon,
  CalendarDaysIcon,
  UserIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import { useStateContext } from "../../contexts/ContextProvider";
import PageTitle from "../../components/PageTitle";

// Ampiasaina ny helpers sy composants avy amin'ny MyGrades (afaka averina eto na importée raha misy module)
function getGradeColor(score) {
  if (score >= 16) return { text: "text-success", bg: "bg-success/15", border: "border-success/30", badge: "badge-success" };
  if (score >= 14) return { text: "text-info",    bg: "bg-info/15",    border: "border-info/30",    badge: "badge-info"    };
  if (score >= 10) return { text: "text-warning",  bg: "bg-warning/15", border: "border-warning/30", badge: "badge-warning" };
  return              { text: "text-error",   bg: "bg-error/15",   border: "border-error/30",   badge: "badge-error"   };
}

function getMention(avg) {
  if (avg >= 16) return { label: "Très Bien", color: "text-success", icon: "🏆" };
  if (avg >= 14) return { label: "Bien",      color: "text-info",    icon: "⭐" };
  if (avg >= 12) return { label: "Assez Bien",color: "text-warning", icon: "👍" };
  if (avg >= 10) return { label: "Passable",  color: "text-warning", icon: "✓"  };
  return               { label: "Insuffisant",color: "text-error",   icon: "⚠️" };
}

function ScoreBar({ score, max = 20 }) {
  const pct = (score / max) * 100;
  const c = getGradeColor(score);
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-base-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${c.text.replace('text-', 'bg-')} transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`text-xs font-mono font-bold w-8 text-right overflow-hidden ${c.text}`}>{score}</span>
    </div>
  );
}

function SubjectCard({ subject, grades, isSelected, onClick }) {
  const avg = grades.length > 0
    ? grades.reduce((a, g) => a + g.score * g.coefficient, 0) /
      grades.reduce((a, g) => a + g.coefficient, 0)
    : 0;
  const c = getGradeColor(avg);
  const best  = Math.max(...grades.map(g => g.score));
  const worst = Math.min(...grades.map(g => g.score));

  return (
    <div
      onClick={onClick}
      className={`card cursor-pointer transition-all duration-200 border-2 ${
        isSelected
          ? `${c.bg} ${c.border} shadow-lg scale-[1.02]`
          : 'bg-base-100 border-base-200 hover:border-base-300 hover:shadow-sm'
      }`}
    >
      <div className="card-body p-4 gap-2">
        <div className="flex items-start justify-between gap-2">
          <p className="font-bold text-sm leading-tight">{subject}</p>
          <span className={`badge badge-sm shrink-0 ${c.badge}`}>{avg.toFixed(1)}</span>
        </div>
        <ScoreBar score={avg} />
        <div className="flex justify-between text-xs text-base-content/40 mt-1">
          <span>↑ {best}/20</span>
          <span>{grades.length} note{grades.length > 1 ? 's' : ''}</span>
          <span>↓ {worst}/20</span>
        </div>
      </div>
    </div>
  );
}

export default function ChildrenGrades() {
  const { currentUser } = useStateContext();
  const [children, setChildren] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState(null);
  const [grades, setGrades] = useState([]);
  const [loadingChildren, setLoadingChildren] = useState(true);
  const [loadingGrades, setLoadingGrades] = useState(false);
  const [termFilter, setTermFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedSubject, setSelectedSubject] = useState(null);

  // Makany ny lisitry ny zanaka
  useEffect(() => {
    const fetchChildren = async () => {
      try {
        const res = await axiosClient.get('/parent/children');
        const data = res.data;
        setChildren(data);
        if (data.length > 0) {
          setSelectedChildId(data[0].id);
        }
      } catch (error) {
        toast.error("Tsy afaka maka ny lisitry ny zanaka");
        console.error(error);
      } finally {
        setLoadingChildren(false);
      }
    };
    fetchChildren();
  }, []);

  // Makany ny naoty rehefa misy zaza voafidy
  useEffect(() => {
    if (!selectedChildId) return;
    setLoadingGrades(true);
    setGrades([]);
    axiosClient.get(`/students/${selectedChildId}/grades`)
      .then(res => {
        const data = res.data.grades || res.data || [];
        setGrades(data);
      })
      .catch(err => {
        toast.error("Tsy afaka maka ny naoty");
        console.error(err);
      })
      .finally(() => setLoadingGrades(false));
  }, [selectedChildId]);

  // Filtre
  const filtered = useMemo(() => {
    return grades.filter(g =>
      (termFilter === "all"    || g.term === termFilter) &&
      (typeFilter === "all"    || g.type === typeFilter) &&
      (!selectedSubject        || g.subject_name === selectedSubject)
    );
  }, [grades, termFilter, typeFilter, selectedSubject]);

  // Statistika
  const globalAvg = useMemo(() => {
    if (!filtered.length) return 0;
    const totalScore = filtered.reduce((a, g) => a + g.score * g.coefficient, 0);
    const totalCoef  = filtered.reduce((a, g) => a + g.coefficient, 0);
    return totalCoef ? totalScore / totalCoef : 0;
  }, [filtered]);

  const bestGrade  = useMemo(() => filtered.length ? Math.max(...filtered.map(g => g.score)) : 0, [filtered]);
  const worstGrade = useMemo(() => filtered.length ? Math.min(...filtered.map(g => g.score)) : 0, [filtered]);

  const subjects = useMemo(() => [...new Set(grades.map(g => g.subject_name))], [grades]);

  const bySubject = useMemo(() => {
    const map = {};
    subjects.forEach(s => {
      map[s] = grades.filter(g =>
        g.subject_name === s &&
        (termFilter === "all" || g.term === termFilter)
      );
    });
    return map;
  }, [grades, subjects, termFilter]);

  const types = useMemo(() => [...new Set(grades.map(g => g.type))], [grades]);

  const subjectAvgs = useMemo(() => {
    return subjects.map(s => {
      const sg = bySubject[s] || [];
      if (!sg.length) return { subject: s, avg: 0 };
      return {
        subject: s,
        avg: sg.reduce((a, g) => a + g.score * g.coefficient, 0) /
             sg.reduce((a, g) => a + g.coefficient, 0),
      };
    });
  }, [subjects, bySubject]);

  const mention = getMention(globalAvg);

  const selectedChild = children.find(c => c.id === selectedChildId);

  if (loadingChildren) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  if (children.length === 0) {
    return (
      <div className="p-6 text-center text-base-content/50">
        <AcademicCapIcon className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="font-medium">Aucun élève associé.</p>
      </div>
    );
  }

  return (
    <div className="px-10 py-6 space-y-5">
      <PageTitle title="Les notes de mon enfant" />
      {/* Header miaraka amin'ny dropdown hisafidianana zaza */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <AcademicCapIcon className="h-7 w-7 text-primary" />
            Les notes de mon enfant
          </h1>
          <p className="text-base-content/50 text-sm mt-0.5">
            {selectedChild?.classe?.name || ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-base-content/50">Elève :</label>
          <select
            className="select select-bordered select-sm focus:select-primary w-48"
            value={selectedChildId || ''}
            onChange={e => setSelectedChildId(parseInt(e.target.value))}
          >
            {children.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {loadingGrades ? (
        <div className="flex justify-center py-12">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      ) : (
        <>
          {/* Statistika mitovy amin'ny MyGrades fa kely ny fanovana anarana */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Moyenne générale */}
            <div className="col-span-2 lg:col-span-1 card bg-base-100 shadow-sm border border-base-200 overflow-hidden">
              <div className="card-body p-5 gap-1">
                <p className="text-xs text-base-content/40 font-semibold uppercase tracking-wider">Moyenne générale</p>
                <div className="flex items-end gap-2 mt-1">
                  <span className={`text-5xl font-black ${getGradeColor(globalAvg).text}`}>
                    {globalAvg.toFixed(1)}
                  </span>
                  <span className="text-base-content/30 text-lg mb-1">/20</span>
                </div>
                <div className={`flex items-center gap-1.5 mt-1 ${mention.color}`}>
                  <span>{mention.icon}</span>
                  <span className="text-sm font-semibold">{mention.label}</span>
                </div>
                <div className="w-full h-2 bg-base-200 rounded-full mt-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${getGradeColor(globalAvg).text.replace('text-','bg-')} transition-all duration-700`}
                    style={{ width: `${(globalAvg/20)*100}%` }}
                  />
                </div>
              </div>
            </div>
            {/* Meilleure note */}
            <div className="card bg-base-100 shadow-sm border border-base-200">
              <div className="card-body p-4 gap-1">
                <p className="text-xs text-base-content/40 font-medium">Meilleure note</p>
                <p className="text-3xl font-extrabold text-success">{bestGrade}<span className="text-lg text-base-content/30">/20</span></p>
                <p className="text-xs text-base-content/40 truncate">{filtered.find(g => g.score === bestGrade)?.subject_name}</p>
              </div>
            </div>
            {/* Note à améliorer */}
            <div className="card bg-base-100 shadow-sm border border-base-200">
              <div className="card-body p-4 gap-1">
                <p className="text-xs text-base-content/40 font-medium">À améliorer</p>
                <p className="text-3xl font-extrabold text-error">{worstGrade}<span className="text-lg text-base-content/30">/20</span></p>
                <p className="text-xs text-base-content/40 truncate">{filtered.find(g => g.score === worstGrade)?.subject_name}</p>
              </div>
            </div>
            {/* Nombre de notes */}
            <div className="card bg-base-100 shadow-sm border border-base-200">
              <div className="card-body p-4 gap-1">
                <p className="text-xs text-base-content/40 font-medium">Notes totales</p>
                <p className="text-3xl font-extrabold text-primary">{filtered.length}</p>
                <p className="text-xs text-base-content/40">{subjects.length} matière{subjects.length > 1 ? 's' : ''}</p>
              </div>
            </div>
          </div>

          {/* Filtres */}
          <div className="card bg-base-100 shadow-sm border border-base-200">
            <div className="card-body p-4">
              <div className="flex flex-wrap gap-3 items-center">
                <FunnelIcon className="h-4 w-4 text-base-content/40 shrink-0" />

                <select
                  className="select select-bordered select-sm focus:select-primary"
                  value={termFilter}
                  onChange={e => setTermFilter(e.target.value)}
                >
                  <option value="all">Tous les trimestres</option>
                  <option value="T1">Trimestre 1</option>
                  <option value="T2">Trimestre 2</option>
                  <option value="T3">Trimestre 3</option>
                </select>

                <select
                  className="select select-bordered select-sm focus:select-primary"
                  value={typeFilter}
                  onChange={e => setTypeFilter(e.target.value)}
                >
                  <option value="all">Tous les types</option>
                  {types.map(t => <option key={t} value={t}>{t}</option>)}
                </select>

                {(termFilter !== "all" || typeFilter !== "all" || selectedSubject) && (
                  <button
                    className="btn btn-ghost btn-xs gap-1"
                    onClick={() => { setTermFilter("all"); setTypeFilter("all"); setSelectedSubject(null); }}
                  >
                    <XCircleIcon className="h-3.5 w-3.5" /> Réinitialiser
                  </button>
                )}

                <span className="ml-auto text-xs text-base-content/40">{filtered.length} note{filtered.length > 1 ? 's' : ''}</span>
              </div>
            </div>
          </div>

          {/* Cartes par matière */}
          <div>
            <h2 className="text-sm font-bold text-base-content/50 uppercase tracking-wider mb-3 flex items-center gap-2">
              <ChartBarIcon className="h-4 w-4" />
              Par matière
              <span className="text-xs font-normal normal-case">— cliquez pour filtrer</span>
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {subjects.map(s => (
                <SubjectCard
                  key={s}
                  subject={s}
                  grades={bySubject[s] || []}
                  isSelected={selectedSubject === s}
                  onClick={() => setSelectedSubject(prev => prev === s ? null : s)}
                />
              ))}
            </div>
          </div>

          {/* Tableau détaillé */}
          <div className="card bg-base-100 shadow-sm border border-base-200 overflow-hidden">
            <div className="card-body p-0">
              <div className="flex items-center justify-between p-4 border-b border-base-200">
                <h2 className="font-bold flex items-center gap-2">
                  <BookOpenIcon className="h-5 w-5 text-primary" />
                  Détail des notes
                  {selectedSubject && (
                    <span className="badge badge-primary badge-sm">{selectedSubject}</span>
                  )}
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="table table-zebra w-full">
                  <thead>
                    <tr className="bg-base-200/60 text-base-content/60 text-xs uppercase tracking-wider">
                      <th>Matière</th>
                      <th>Évaluation</th>
                      <th>Type</th>
                      <th>Note</th>
                      <th className="hidden sm:table-cell">Coef.</th>
                      <th className="hidden md:table-cell">Enseignant</th>
                      <th className="hidden lg:table-cell">Date</th>
                      <th className="hidden md:table-cell">Trimestre</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="text-center py-16 text-base-content/40">
                          <AcademicCapIcon className="h-10 w-10 mx-auto mb-2 opacity-30" />
                          <p>Aucune note disponible</p>
                        </td>
                      </tr>
                    ) : (
                      filtered.sort((a, b) => new Date(b.date) - new Date(a.date)).map(g => {
                        const c = getGradeColor(g.score);
                        return (
                          <tr key={g.id} className="hover:bg-base-200/30 transition-colors">
                            <td><span className="font-semibold text-sm">{g.subject_name}</span></td>
                            <td>
                              <div>
                                <p className="text-sm font-medium">{g.title}</p>
                                {g.comment && (
                                  <p className="text-xs text-base-content/40 italic truncate max-w-[200px]">{g.comment}</p>
                                )}
                              </div>
                            </td>
                            <td><span className="badge badge-ghost badge-sm">{g.type}</span></td>
                            <td>
                              <div className="flex items-center gap-2 min-w-[100px]">
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm ${c.bg} ${c.text} border ${c.border}`}>
                                  {g.score}
                                </div>
                                <div className="flex-1 hidden sm:block">
                                  <ScoreBar score={g.score} />
                                </div>
                              </div>
                            </td>
                            <td className="hidden sm:table-cell"><span className="badge badge-outline badge-sm">×{g.coefficient}</span></td>
                            <td className="hidden md:table-cell text-sm text-base-content/60">
                              <div className="flex items-center gap-1">
                                <UserIcon className="h-3.5 w-3.5 opacity-40" />
                                {g.teacher_name}
                              </div>
                            </td>
                            <td className="hidden lg:table-cell text-sm text-base-content/50">
                              <div className="flex items-center gap-1">
                                <CalendarDaysIcon className="h-3.5 w-3.5 opacity-40" />
                                {new Date(g.date).toLocaleDateString('fr-FR')}
                              </div>
                            </td>
                            <td className="hidden md:table-cell"><span className="badge badge-sm badge-ghost">{g.term}</span></td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Analyse rapide (mitovy) */}
          {filtered.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="card bg-base-100 shadow-sm border border-base-200">
                <div className="card-body p-4 gap-3">
                  <h3 className="font-bold flex items-center gap-2 text-success">
                    <CheckCircleIcon className="h-5 w-5" />
                    Points forts
                  </h3>
                  <div className="space-y-2">
                    {subjectAvgs.filter(s => s.avg >= 14).sort((a,b) => b.avg - a.avg).slice(0,3).map(s => (
                      <div key={s.subject} className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium truncate">{s.subject}</span>
                        <span className="badge badge-success badge-sm shrink-0">{s.avg.toFixed(1)}/20</span>
                      </div>
                    ))}
                    {subjectAvgs.filter(s => s.avg >= 14).length === 0 && (
                      <p className="text-sm text-base-content/40 italic">Continuez vos efforts !</p>
                    )}
                  </div>
                </div>
              </div>
              <div className="card bg-base-100 shadow-sm border border-base-200">
                <div className="card-body p-4 gap-3">
                  <h3 className="font-bold flex items-center gap-2 text-warning">
                    <ExclamationTriangleIcon className="h-5 w-5" />
                    À améliorer
                  </h3>
                  <div className="space-y-2">
                    {subjectAvgs.filter(s => s.avg < 14).sort((a,b) => a.avg - b.avg).slice(0,3).map(s => (
                      <div key={s.subject} className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium truncate">{s.subject}</span>
                        <span className={`badge badge-sm shrink-0 ${s.avg < 10 ? 'badge-error' : 'badge-warning'}`}>
                          {s.avg.toFixed(1)}/20
                        </span>
                      </div>
                    ))}
                    {subjectAvgs.filter(s => s.avg < 14).length === 0 && (
                      <p className="text-sm text-success italic">Toutes les matières sont au-dessus de 14 !</p>
                    )}
                  </div>
                </div>
              </div>
              {filtered.find(g => g.comment) && (
                <div className="sm:col-span-2 card bg-base-100 shadow-sm border border-base-200">
                  <div className="card-body p-4 gap-2">
                    <h3 className="font-bold flex items-center gap-2">
                      <UserIcon className="h-5 w-5 text-primary" />
                      Commentaires récents
                    </h3>
                    <div className="space-y-2">
                      {filtered.filter(g => g.comment).slice(0,3).map(g => (
                        <div key={g.id} className="flex gap-3 p-3 bg-base-200/40 rounded-xl">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${getGradeColor(g.score).bg} ${getGradeColor(g.score).text}`}>
                            {g.score}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-base-content/50">
                              {g.subject_name} — {g.title} · {g.teacher_name}
                            </p>
                            <p className="text-sm italic text-base-content/70 mt-0.5">"{g.comment}"</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
import { useState, useEffect, useMemo } from "react";
import axiosClient from "../../services/axios";
import { useStateContext } from "../../contexts/ContextProvider";
import {
  RectangleStackIcon,
  UserGroupIcon,
  BookOpenIcon,
  ClockIcon,
  MapPinIcon,
  MagnifyingGlassIcon,
  CalendarDaysIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from "@heroicons/react/24/outline";

// ─── Demo data ─────────────────────────────────────────────────────────────────
const DEMO_DATA = [
  {
    id: 1, name: "6ème A", level: "Primaire", room: "Salle 12",
    academic_year: "2026-2027", students_count: 12,
    subjects: ["Mathématiques"],
    schedules: [
      { id:1, day:"Lundi",    start_time:"08:00", end_time:"10:00", subject:"Mathématiques", room:"Salle 12",     color:"#6366f1", class_id:1 },
      { id:2, day:"Mercredi", start_time:"10:00", end_time:"12:00", subject:"Mathématiques", room:"Salle 12",     color:"#6366f1", class_id:1 },
      { id:3, day:"Vendredi", start_time:"14:00", end_time:"16:00", subject:"Mathématiques", room:"Salle Labo 1", color:"#6366f1", class_id:1 },
    ],
  },
  {
    id: 2, name: "5ème A", level: "Collège", room: "Salle 4",
    academic_year: "2026-2027", students_count: 14,
    subjects: ["Mathématiques"],
    schedules: [
      { id:4, day:"Mardi",  start_time:"08:00", end_time:"10:00", subject:"Mathématiques", room:"Salle 4", color:"#6366f1", class_id:2 },
      { id:5, day:"Jeudi",  start_time:"10:00", end_time:"12:00", subject:"Mathématiques", room:"Salle 4", color:"#6366f1", class_id:2 },
    ],
  },
];

const DAYS_ORDER = ["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"];

// ─── Helpers ───────────────────────────────────────────────────────────────────
function getInitials(name = "") {
  return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
}

const AVATAR_COLORS = [
  "bg-primary/20 text-primary",   "bg-secondary/20 text-secondary",
  "bg-accent/20 text-accent",     "bg-success/20 text-success",
  "bg-info/20 text-info",         "bg-warning/20 text-warning",
];

function avatarColor(name = "") {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}

function dayBadgeColor(day) {
  const map = {
    Lundi:"badge-primary", Mardi:"badge-secondary", Mercredi:"badge-accent",
    Jeudi:"badge-success",  Vendredi:"badge-warning", Samedi:"badge-error",
  };
  return map[day] || "badge-ghost";
}

// ─── Carte classe expandable ───────────────────────────────────────────────────
function ClasseCard({ classe, isExpanded, onToggle }) {
  const color = avatarColor(classe.name);

  const sortedSchedules = useMemo(() =>
    [...(classe.schedules || [])].sort((a, b) => {
      const di = DAYS_ORDER.indexOf(a.day) - DAYS_ORDER.indexOf(b.day);
      return di !== 0 ? di : a.start_time.localeCompare(b.start_time);
    }),
    [classe.schedules]
  );

  // Heures totales / semaine
  const totalHours = useMemo(() =>
    sortedSchedules.reduce((acc, s) => {
      const [sh, sm] = s.start_time.split(":").map(Number);
      const [eh, em] = s.end_time.split(":").map(Number);
      return acc + (eh * 60 + em - sh * 60 - sm);
    }, 0) / 60,
    [sortedSchedules]
  );

  return (
    <div className="card bg-base-100 shadow-sm border border-base-200 overflow-hidden">

      {/* ── Header cliquable ── */}
      <div
        className="flex items-center gap-4 p-4 cursor-pointer hover:bg-base-200/40 transition-colors select-none"
        onClick={onToggle}
      >
        {/* Avatar */}
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-black shrink-0 ${color}`}>
          {getInitials(classe.name)}
        </div>

        {/* Infos */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-extrabold text-base">{classe.name}</h3>
            {classe.level && <span className="badge badge-ghost badge-sm">{classe.level}</span>}
            {classe.academic_year && <span className="badge badge-outline badge-xs">{classe.academic_year}</span>}
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1">
            {classe.subjects?.map(s => (
              <span key={s} className="text-xs text-primary font-semibold flex items-center gap-1">
                <BookOpenIcon className="h-3 w-3" />{s}
              </span>
            ))}
            {classe.room && (
              <span className="text-xs text-base-content/40 flex items-center gap-1">
                <MapPinIcon className="h-3 w-3" />{classe.room}
              </span>
            )}
          </div>
        </div>

        {/* Stats + toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex flex-col items-end gap-0.5">
            <div className="flex items-center gap-1 text-sm font-semibold">
              <UserGroupIcon className="h-4 w-4 text-base-content/40" />
              {classe.students_count ?? 0}
              <span className="text-xs text-base-content/40 font-normal">élèves</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-base-content/40">
              <ClockIcon className="h-3.5 w-3.5" />
              {totalHours}h/sem · {sortedSchedules.length} cours
            </div>
          </div>
          <div className="p-1.5 rounded-lg bg-base-200">
            {isExpanded
              ? <ChevronUpIcon   className="h-4 w-4 text-base-content/50" />
              : <ChevronDownIcon className="h-4 w-4 text-base-content/50" />
            }
          </div>
        </div>
      </div>

      {/* ── Emploi du temps expandé ── */}
      {isExpanded && (
        <div className="border-t border-base-200">
          {sortedSchedules.length === 0 ? (
            <div className="flex flex-col items-center py-8 text-base-content/30">
              <CalendarDaysIcon className="h-8 w-8 mb-1 opacity-40" />
              <p className="text-sm">Aucun cours planifié</p>
            </div>
          ) : (
            <div className="p-4 space-y-2">
              <p className="text-xs font-bold text-base-content/40 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <CalendarDaysIcon className="h-3.5 w-3.5" />
                Emploi du temps — {classe.name}
              </p>

              {sortedSchedules.map(s => (
                <div
                  key={s.id}
                  className="flex items-center gap-3 p-3 bg-base-200/40 rounded-xl hover:bg-base-200/70 transition-colors"
                >
                  {/* Color dot */}
                  <div
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ background: s.color || "#6366f1" }}
                  />

                  {/* Jour */}
                  <span className={`badge badge-sm shrink-0 ${dayBadgeColor(s.day)}`}>
                    {s.day}
                  </span>

                  {/* Heure */}
                  <div className="flex items-center gap-1 text-sm font-mono font-semibold shrink-0">
                    <ClockIcon className="h-3.5 w-3.5 text-base-content/40" />
                    {s.start_time} – {s.end_time}
                  </div>

                  {/* Matière */}
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-semibold truncate block">{s.subject}</span>
                  </div>

                  {/* Salle */}
                  {s.room && (
                    <div className="flex items-center gap-1 text-xs text-base-content/40 shrink-0">
                      <MapPinIcon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{s.room}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Page principale ───────────────────────────────────────────────────────────
export default function MyClasses() {
  const { currentUser } = useStateContext();

  const [classes,  setClasses]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [isDemo,   setIsDemo]   = useState(false);
  const [search,   setSearch]   = useState("");
  const [expanded, setExpanded] = useState({});

  // ── Fetch /teachers/{id}/schedule → déjà groupé par classe ────────────────
  useEffect(() => {
    if (!currentUser?.id) return;
    setLoading(true);

    axiosClient.get(`/teachers/${currentUser.id}/schedule`)
      .then(({ data }) => {
        // Response vaovao = array of classes groupées (avy amin'ny ScheduleController)
        if (!Array.isArray(data) || data.length === 0) {
          setClasses(DEMO_DATA);
          setIsDemo(true);
        } else {
          setClasses(data);
        }
      })
      .catch(() => {
        setClasses(DEMO_DATA);
        setIsDemo(true);
      })
      .finally(() => setLoading(false));
  }, [currentUser]);

  // ── Filtrage ────────────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    if (!search) return classes;
    const q = search.toLowerCase();
    return classes.filter(c =>
      c.name?.toLowerCase().includes(q) ||
      c.level?.toLowerCase().includes(q) ||
      c.subjects?.some(s => s.toLowerCase().includes(q))
    );
  }, [classes, search]);

  // ── Stats globales ──────────────────────────────────────────────────────────
  const totalStudents = classes.reduce((a, c) => a + (c.students_count ?? 0), 0);
  const totalCours    = classes.reduce((a, c) => a + (c.schedules?.length ?? 0), 0);
  const allSubjects   = [...new Set(classes.flatMap(c => c.subjects ?? []))];

  const toggleExpand = (id) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  const expandAll    = () => setExpanded(Object.fromEntries(classes.map(c => [c.id, true])));
  const collapseAll  = () => setExpanded({});

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <span className="loading loading-spinner loading-lg text-primary" />
        <p className="text-base-content/50 text-sm">Chargement des classes...</p>
      </div>
    </div>
  );

  return (
    <div className="px-10 py-8 space-y-5">

      {/* ── Header ────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <RectangleStackIcon className="h-7 w-7 text-primary" />
            Mes Classes
          </h1>
          <p className="text-base-content/50 text-sm mt-0.5">
            {classes.length} classe{classes.length > 1 ? "s" : ""} ·{" "}
            {totalStudents} élèves · {totalCours} cours/semaine
          </p>
        </div>
        {isDemo && (
          <div className="alert alert-info py-2 text-xs shrink-0">
            <BookOpenIcon className="h-4 w-4 shrink-0" />
            Données de démonstration
          </div>
        )}
      </div>

      {/* ── Stats 4 cards ─────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="card bg-base-100 shadow-sm border border-base-200">
          <div className="card-body p-4 gap-0.5">
            <p className="text-xs text-base-content/40 font-medium">Classes</p>
            <p className="text-3xl font-extrabold text-primary">{classes.length}</p>
          </div>
        </div>
        <div className="card bg-base-100 shadow-sm border border-base-200">
          <div className="card-body p-4 gap-0.5">
            <p className="text-xs text-base-content/40 font-medium">Élèves total</p>
            <p className="text-3xl font-extrabold text-secondary">{totalStudents}</p>
          </div>
        </div>
        <div className="card bg-base-100 shadow-sm border border-base-200">
          <div className="card-body p-4 gap-0.5">
            <p className="text-xs text-base-content/40 font-medium">Cours/semaine</p>
            <p className="text-3xl font-extrabold text-success">{totalCours}</p>
          </div>
        </div>
        <div className="card bg-base-100 shadow-sm border border-base-200">
          <div className="card-body p-4 gap-0.5">
            <p className="text-xs text-base-content/40 font-medium">Matières</p>
            <p className="text-3xl font-extrabold text-info">{allSubjects.length}</p>
            {allSubjects.length > 0 && (
              <p className="text-xs text-base-content/40 truncate">{allSubjects.join(", ")}</p>
            )}
          </div>
        </div>
      </div>

      {/* ── Search + expand controls ───────────────────────────── */}
      <div className="flex flex-wrap gap-3 items-center">
        <label className="input input-bordered flex items-center gap-2 focus-within:input-primary flex-1 min-w-48">
          <MagnifyingGlassIcon className="h-4 w-4 opacity-40 shrink-0" />
          <input
            type="text"
            placeholder="Rechercher une classe, matière..."
            className="grow"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </label>
        <div className="flex gap-2">
          <button onClick={expandAll}   className="btn btn-ghost btn-sm">Tout ouvrir</button>
          <button onClick={collapseAll} className="btn btn-ghost btn-sm">Tout fermer</button>
        </div>
      </div>

      {/* ── Liste classes ──────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <div className="card bg-base-100 shadow-sm border border-base-200">
          <div className="card-body items-center text-center py-16">
            <RectangleStackIcon className="h-12 w-12 opacity-20 mb-2" />
            <p className="font-medium text-base-content/50">
              {search ? "Aucune classe trouvée" : "Aucune classe assignée"}
            </p>
            {!search && (
              <p className="text-xs text-base-content/30 mt-1">
                Contactez l'administrateur pour assigner des cours
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(c => (
            <ClasseCard
              key={c.id}
              classe={c}
              isExpanded={!!expanded[c.id]}
              onToggle={() => toggleExpand(c.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
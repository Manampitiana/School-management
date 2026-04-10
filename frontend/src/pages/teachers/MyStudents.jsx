import { useState, useEffect, useMemo } from "react";
import axiosClient from "../../services/axios";
import { useStateContext } from "../../contexts/ContextProvider";
import {
  UserGroupIcon,
  MagnifyingGlassIcon,
  AcademicCapIcon,
  RectangleStackIcon,
  IdentificationIcon,
  ChevronUpDownIcon,
  FunnelIcon,
  XMarkIcon,
  BookOpenIcon,
} from "@heroicons/react/24/outline";

// ─── Demo data ─────────────────────────────────────────────────────────────────
const DEMO_STUDENTS = [
  { id: 1, name: "Andriantsoa Hery", matricule: "STU-001", gender: "M", avatar: null, class_id: 1, class_name: "6ème A", average: 17.2 },
  { id: 2, name: "Rasoa Miora", matricule: "STU-002", gender: "F", avatar: null, class_id: 1, class_name: "6ème A", average: 16.8 },
  { id: 3, name: "Rakoto Feno", matricule: "STU-003", gender: "M", avatar: null, class_id: 1, class_name: "6ème A", average: 15.9 },
  { id: 4, name: "Randriamaro Lova", matricule: "STU-004", gender: "F", avatar: null, class_id: 1, class_name: "6ème A", average: 15.3 },
  { id: 5, name: "Rakotondrabe Tiana", matricule: "STU-005", gender: "M", avatar: null, class_id: 2, class_name: "5ème A", average: 14.7 },
  { id: 6, name: "Andrianarison Voavy", matricule: "STU-006", gender: "F", avatar: null, class_id: 2, class_name: "5ème A", average: 14.2 },
  { id: 7, name: "Ratsimbazafy Mamy", matricule: "STU-007", gender: "M", avatar: null, class_id: 2, class_name: "5ème A", average: 13.8 },
  { id: 8, name: "Rasoamampionona Beby", matricule: "STU-008", gender: "F", avatar: null, class_id: 3, class_name: "6ème B", average: 13.1 },
  { id: 9, name: "Rajaobelina Ndriana", matricule: "STU-009", gender: "M", avatar: null, class_id: 3, class_name: "6ème B", average: 12.5 },
  { id: 10, name: "Andrianasolo Ketsa", matricule: "STU-010", gender: "F", avatar: null, class_id: 3, class_name: "6ème B", average: 12.0 },
];

// ─── Helpers ───────────────────────────────────────────────────────────────────
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

function getInitials(name = "") {
  return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
}

const AVATAR_COLORS = [
  "bg-primary/20 text-primary", "bg-secondary/20 text-secondary",
  "bg-accent/20 text-accent", "bg-success/20 text-success",
  "bg-info/20 text-info", "bg-warning/20 text-warning",
];

function avatarColor(name = "") {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}

function getAvgColor(avg) {
  if (avg == null) return { text: "text-base-content/30", bg: "bg-base-200", bar: "bg-base-300" };
  if (avg >= 16) return { text: "text-success", bg: "bg-success/15", bar: "bg-success" };
  if (avg >= 14) return { text: "text-info", bg: "bg-info/15", bar: "bg-info" };
  if (avg >= 10) return { text: "text-warning", bg: "bg-warning/15", bar: "bg-warning" };
  return { text: "text-error", bg: "bg-error/15", bar: "bg-error" };
}

// ─── Avatar component ──────────────────────────────────────────────────────────
function Avatar({ name, avatarPath, size = "w-9 h-9" }) {
  const [imgError, setImgError] = useState(false);
  const url = avatarPath && !imgError ? `${BASE_URL}/storage/${avatarPath}` : null;
  const color = avatarColor(name);

  return (
    <div className={`${size} rounded-xl overflow-hidden shrink-0 flex items-center justify-center font-black text-xs ${color}`}>
      {url ? (
        <img src={url} alt={name} className="w-full h-full object-cover"
          onError={() => setImgError(true)} />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
}

// ─── Ligne student ─────────────────────────────────────────────────────────────
function StudentRow({ student }) {
  const c = getAvgColor(student.average);

  return (
    <tr className="hover:bg-base-200/30 transition-colors">
      {/* Avatar + Nom */}
      <td>
        <div className="flex items-center gap-3 min-w-0">
          <Avatar name={student.name} avatarPath={student.avatar} />
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate">{student.name}</p>
            <p className="text-xs text-base-content/40 font-mono">{student.matricule ?? "—"}</p>
          </div>
        </div>
      </td>

      {/* Classe */}
      <td className="hidden sm:table-cell">
        {/* {console.log('Badge:', student.badge)} */}
        {student.class_name || student.badge ? (
          <span
            className={`badge badge-sm gap-1 text-xs ${student.badge === 'redouble'
                ? 'badge-error'
                : student.badge === 'promoted'
                  ? 'badge-success'
                  : student.badge === 'graduated'
                    ? 'badge-warning'
                    : 'badge-primary'
              }`}
          >
            <RectangleStackIcon className="h-3 w-3" />

            {student.badge === 'redouble' && '🔄 '}
            {student.badge === 'graduated' && '🎓 '}
            {student.badge === 'promoted' && '✅ '}

            {student.class_name ?? 'Diplômé'}
          </span>
        ) : (
          <span className="text-base-content/30 text-xs">—</span>
        )}
      </td>

      {/* Genre */}
      <td className="hidden md:table-cell">
        <span className="badge badge-sm badge-outline">
          {student.gender === "M" ? "♂ Garçon" : student.gender === "F" ? "♀ Fille" : "—"}
        </span>
      </td>

      {/* Moyenne */}
      <td>
        {student.average != null ? (
          <div className="flex items-center gap-2">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${c.bg} ${c.text}`}>
              {student.average.toFixed(1)}
            </div>
            <div className="hidden lg:block w-16">
              <div className="h-1.5 bg-base-200 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${c.bar} transition-all`}
                  style={{ width: `${(student.average / 20) * 100}%` }} />
              </div>
            </div>
          </div>
        ) : (
          <span className="text-xs text-base-content/30 italic">—</span>
        )}
      </td>
    </tr>
  );
}

// ─── Page principale ───────────────────────────────────────────────────────────
export default function MyStudents() {
  const { currentUser } = useStateContext();

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [search, setSearch] = useState("");
  const [filterClass, setFilterClass] = useState(""); // "" = toutes
  const [sortBy, setSortBy] = useState("name"); // name | class | average

  // ── Fetch ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!currentUser?.id) return;
    setLoading(true);

    axiosClient.get(`/teachers/${currentUser.id}/students`)
      .then(({ data }) => {
        if (!Array.isArray(data) || data.length === 0) {
          setStudents(DEMO_STUDENTS);
          setIsDemo(true);
        } else {
          setStudents(data);
        }
      })
      .catch(() => {
        setStudents(DEMO_STUDENTS);
        setIsDemo(true);
      })
      .finally(() => setLoading(false));
  }, [currentUser]);

  // ── Classes disponibles (pour le filtre) ───────────────────────────────────
  const availableClasses = useMemo(() =>
    [...new Map(students.map(s => [s.class_id, { id: s.class_id, name: s.class_name }])).values()],
    [students]
  );

  // ── Filtrage + tri ─────────────────────────────────────────────────────────
  const processed = useMemo(() => {
    let list = [...students];

    // Filtre classe
    if (filterClass) list = list.filter(s => String(s.class_id) === filterClass);

    // Filtre search
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.matricule?.toLowerCase().includes(q) ||
        s.class_name?.toLowerCase().includes(q)
      );
    }

    // Tri
    list.sort((a, b) => {
      if (sortBy === "class") return (a.class_name ?? "").localeCompare(b.class_name ?? "");
      if (sortBy === "average") return (b.average ?? 0) - (a.average ?? 0);
      return a.name.localeCompare(b.name);
    });

    return list;
  }, [students, search, filterClass, sortBy]);

  // ── Stats ──────────────────────────────────────────────────────────────────
  const girlsCount = students.filter(s => s.gender === "F").length;
  const boysCount = students.filter(s => s.gender === "M").length;
  const withAvg = students.filter(s => s.average != null);
  const classAvg = withAvg.length
    ? (withAvg.reduce((a, s) => a + s.average, 0) / withAvg.length).toFixed(2)
    : null;

  const resetFilters = () => { setSearch(""); setFilterClass(""); setSortBy("name"); };
  const hasFilters = search || filterClass || sortBy !== "name";

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <span className="loading loading-spinner loading-lg text-primary" />
        <p className="text-base-content/50 text-sm">Chargement des élèves...</p>
      </div>
    </div>
  );

  return (
    <div className="px-10 py-8 space-y-5">

      {/* ── Header ────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <UserGroupIcon className="h-7 w-7 text-primary" />
            Mes Élèves
          </h1>
          <p className="text-base-content/50 text-sm mt-0.5">
            {students.length} élève{students.length > 1 ? "s" : ""} ·{" "}
            {availableClasses.length} classe{availableClasses.length > 1 ? "s" : ""}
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
            <p className="text-xs text-base-content/40 font-medium">Total élèves</p>
            <p className="text-3xl font-extrabold text-primary">{students.length}</p>
          </div>
        </div>

        <div className="card bg-base-100 shadow-sm border border-base-200">
          <div className="card-body p-4 gap-0.5">
            <p className="text-xs text-base-content/40 font-medium">Classes</p>
            <p className="text-3xl font-extrabold text-secondary">{availableClasses.length}</p>
            <div className="flex flex-wrap gap-1 mt-0.5">
              {availableClasses.slice(0, 3).map(c => (
                <span key={c.id} className="badge badge-ghost badge-xs">{c.name}</span>
              ))}
              {availableClasses.length > 3 && (
                <span className="badge badge-ghost badge-xs">+{availableClasses.length - 3}</span>
              )}
            </div>
          </div>
        </div>

        <div className="card bg-base-100 shadow-sm border border-base-200">
          <div className="card-body p-4 gap-1">
            <p className="text-xs text-base-content/40 font-medium">Garçons / Filles</p>
            <div className="flex items-end gap-2">
              <span className="text-2xl font-extrabold text-info">{boysCount}</span>
              <span className="text-base-content/30 text-lg mb-0.5">/</span>
              <span className="text-2xl font-extrabold text-pink-400">{girlsCount}</span>
            </div>
            <div className="flex gap-1 text-xs text-base-content/40">
              <span>♂ {boysCount}</span>
              <span>♀ {girlsCount}</span>
            </div>
          </div>
        </div>

        <div className="card bg-base-100 shadow-sm border border-base-200">
          <div className="card-body p-4 gap-1">
            <p className="text-xs text-base-content/40 font-medium">Moyenne générale</p>
            {classAvg ? (
              <>
                <p className={`text-3xl font-extrabold ${getAvgColor(parseFloat(classAvg)).text}`}>
                  {classAvg}
                </p>
                <div className="w-full h-1.5 bg-base-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${getAvgColor(parseFloat(classAvg)).bar} transition-all`}
                    style={{ width: `${(parseFloat(classAvg) / 20) * 100}%` }}
                  />
                </div>
              </>
            ) : (
              <p className="text-2xl font-extrabold text-base-content/20">—</p>
            )}
          </div>
        </div>
      </div>

      {/* ── Filters ───────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-3 items-center">

        {/* Search */}
        <label className="input input-bordered flex items-center gap-2 focus-within:input-primary flex-1 min-w-48">
          <MagnifyingGlassIcon className="h-4 w-4 opacity-40 shrink-0" />
          <input
            type="text"
            placeholder="Rechercher un élève..."
            className="grow"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch("")}>
              <XMarkIcon className="h-4 w-4 opacity-40 hover:opacity-100" />
            </button>
          )}
        </label>

        {/* Filtre classe */}
        {availableClasses.length > 1 && (
          <select
            className="select select-bordered select-sm focus:select-primary"
            value={filterClass}
            onChange={e => setFilterClass(e.target.value)}
          >
            <option value="">Toutes les classes</option>
            {availableClasses.map(c => (
              <option key={c.id} value={String(c.id)}>{c.name}</option>
            ))}
          </select>
        )}

        {/* Tri */}
        <select
          className="select select-bordered select-sm focus:select-primary"
          value={sortBy}
          onChange={e => setSortBy(e.target.value)}
        >
          <option value="name">Trier par nom</option>
          <option value="class">Trier par classe</option>
          <option value="average">Trier par moyenne</option>
        </select>

        {/* Reset */}
        {hasFilters && (
          <button onClick={resetFilters} className="btn btn-ghost btn-sm gap-1 text-base-content/50">
            <XMarkIcon className="h-4 w-4" /> Réinitialiser
          </button>
        )}
      </div>

      {/* ── Tableau élèves ────────────────────────────────────── */}
      <div className="card bg-base-100 shadow-sm border border-base-200 overflow-hidden">
        <div className="card-body p-0">

          {/* Header */}
          <div className="flex items-center justify-between gap-3 p-4 border-b border-base-200">
            <h2 className="font-bold flex items-center gap-2">
              <UserGroupIcon className="h-5 w-5 text-primary" />
              Élèves
              <span className="badge badge-ghost badge-sm">{processed.length}</span>
              {filterClass && (
                <span className="badge badge-primary badge-sm">
                  {availableClasses.find(c => String(c.id) === filterClass)?.name}
                </span>
              )}
            </h2>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="table table-zebra w-full">
              <thead>
                <tr className="bg-base-200/60 text-base-content/60 text-xs uppercase tracking-wider">
                  <th>Élève</th>
                  <th className="hidden sm:table-cell w-32">Classe</th>
                  <th className="hidden md:table-cell w-28">Genre</th>
                  <th className="w-36">Moyenne</th>
                </tr>
              </thead>
              <tbody>
                {processed.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-12 text-base-content/40">
                      <UserGroupIcon className="h-10 w-10 mx-auto mb-2 opacity-30" />
                      <p>Aucun élève trouvé</p>
                    </td>
                  </tr>
                ) : (
                  processed.map(s => <StudentRow key={s.id} student={s} />)
                )}
              </tbody>
            </table>
          </div>

          {/* Footer count */}
          {processed.length > 0 && (
            <div className="px-4 py-2 border-t border-base-200 text-xs text-base-content/40">
              {processed.length} élève{processed.length > 1 ? "s" : ""} affiché{processed.length > 1 ? "s" : ""}
              {students.length !== processed.length && ` sur ${students.length}`}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
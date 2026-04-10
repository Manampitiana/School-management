import { useState, useEffect, useMemo } from "react";
import axiosClient from "../../services/axios";
import { useStateContext } from "../../contexts/ContextProvider";
import {
  AcademicCapIcon,
  UserGroupIcon,
  UserIcon,
  BookOpenIcon,
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
  MagnifyingGlassIcon,
  ChevronUpDownIcon,
  CalendarDaysIcon,
  TrophyIcon,
  IdentificationIcon,
} from "@heroicons/react/24/outline";
import PageTitle from "../../components/PageTitle";

// ─── Demo data ─────────────────────────────────────────────────────────────────
const DEMO_CLASSE = {
  id: 1,
  name: "6ème A",
  level: "Collège",
  room: "Salle 12",
  year: "2026–2027",
  teacher: {
    name: "M. Rakoto Andry",
    email: "rakoto.andry@ecole.mg",
    phone: "+261 34 00 000 00",
    subject: "Mathématiques",
  },
  students: [
    { id: 1,  name: "Andriantsoa Hery",    matricule: "STU-001", gender: "M", rank: 1,  average: 17.2 },
    { id: 2,  name: "Rasoa Miora",          matricule: "STU-002", gender: "F", rank: 2,  average: 16.8 },
    { id: 3,  name: "Rakoto Feno",          matricule: "STU-003", gender: "M", rank: 3,  average: 15.9 },
    { id: 4,  name: "Randriamaro Lova",     matricule: "STU-004", gender: "F", rank: 4,  average: 15.3 },
    { id: 5,  name: "Rakotondrabe Tiana",   matricule: "STU-005", gender: "M", rank: 5,  average: 14.7 },
    { id: 6,  name: "Andrianarison Voavy",  matricule: "STU-006", gender: "F", rank: 6,  average: 14.2 },
    { id: 7,  name: "Ratsimbazafy Mamy",    matricule: "STU-007", gender: "M", rank: 7,  average: 13.8 },
    { id: 8,  name: "Rasoamampionona Beby", matricule: "STU-008", gender: "F", rank: 8,  average: 13.1 },
    { id: 9,  name: "Rajaobelina Ndriana",  matricule: "STU-009", gender: "M", rank: 9,  average: 12.5 },
    { id: 10, name: "Andrianasolo Ketsa",   matricule: "STU-010", gender: "F", rank: 10, average: 12.0 },
    { id: 11, name: "Rasolonjatovo Rivo",   matricule: "STU-011", gender: "M", rank: 11, average: 11.4 },
    { id: 12, name: "Rakotonirina Soa",     matricule: "STU-012", gender: "F", rank: 12, average: 10.8 },
  ],
};

// ID ny mpianatra connecté (simulé)
const CURRENT_STUDENT_ID = 4;

// ─── Helpers ───────────────────────────────────────────────────────────────────
function getAvgColor(avg) {
  if (avg >= 16) return { text: "text-success", bg: "bg-success/15", badge: "badge-success" };
  if (avg >= 14) return { text: "text-info",    bg: "bg-info/15",    badge: "badge-info"    };
  if (avg >= 10) return { text: "text-warning",  bg: "bg-warning/15", badge: "badge-warning" };
  return               { text: "text-error",    bg: "bg-error/15",   badge: "badge-error"   };
}

function getInitials(name) {
  return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
}


// Avatar coloré basé sur le nom
const AVATAR_COLORS = [
  "bg-primary/20 text-primary",
  "bg-secondary/20 text-secondary",
  "bg-accent/20 text-accent",
  "bg-success/20 text-success",
  "bg-info/20 text-info",
  "bg-warning/20 text-warning",
];

function avatarColor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

// ─── Carte enseignant ──────────────────────────────────────────────────────────
function TeacherCard({ teacher }) {
  const avatarUrl = teacher.avatar
    ? `http://localhost:8000/storage/${teacher.avatar}`
    : null;

    // console.log('teacher:', teacher);
    // console.log('avatar:', teacher.avatar);
    // console.log('avatarUrl:', avatarUrl);
  return (
    <div className="card bg-base-100 shadow-sm border border-base-200">
      <div className="card-body p-5">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          {/* <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-lg font-black shrink-0 ${avatarColor(teacher.name)}`}>
            <img src={`http://localhost:8000/storage/${teacher.avatar}`} alt="" />
            {getInitials(teacher.name)}
          </div> */}
          {/* Avatar — sary raha misy, initiales raha tsy misy */}
          <div className={`w-14 h-14 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center text-lg font-black ${avatarColor(teacher.name)}`}>
            {/* {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={teacher.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Raha tsy miasa ny sary → mampiseho initiales
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
            ) : null} */}
            {/* Initiales — hidden raha misy sary, visible raha tsy misy */}
            

            {teacher.avatar ? (
              <img
              src={`http://localhost:8000/storage/${teacher.avatar}`}
              alt="avatar"
              className="w-10 h-10 rounded-xl object-cover"
              />
            ) : (
            <span style={{ display: avatarUrl ? 'none' : 'flex' }}>
            {getInitials(teacher.name)}
            </span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-extrabold text-base truncate">{teacher.name}</h3>
              <span className="badge badge-primary badge-sm shrink-0">Titulaire</span>
            </div>
            <p className="text-sm text-base-content/50 mt-0.5 flex items-center gap-1">
              <BookOpenIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{teacher.subject}</span>
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
              {teacher.email && (
                <a href={`mailto:${teacher.email}`}
                  className="flex items-center gap-1 text-xs text-base-content/50 hover:text-primary transition-colors min-w-0">
                  <EnvelopeIcon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{teacher.email}</span>
                </a>
              )}
              {teacher.phone && (
                <a href={`tel:${teacher.phone}`}
                  className="flex items-center gap-1 text-xs text-base-content/50 hover:text-primary transition-colors whitespace-nowrap">
                  <PhoneIcon className="h-3.5 w-3.5 shrink-0" />
                  {teacher.phone}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Ligne étudiant ────────────────────────────────────────────────────────────
function StudentRow({ student, isSelf }) {
  const c = getAvgColor(student.average);
  const color = avatarColor(student.name);

  return (
    <tr className={`transition-colors ${isSelf ? "bg-primary/5 hover:bg-primary/10" : "hover:bg-base-200/30"}`}>
      {/* Rang */}
      <td className="w-12 text-center">
        {student.rank <= 3 ? (
          <div className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-xs mx-auto
            ${student.rank === 1 ? "bg-yellow-400/20 text-yellow-500" :
              student.rank === 2 ? "bg-slate-400/20 text-slate-400" :
              "bg-amber-700/20 text-amber-600"}`}>
            {student.rank}
          </div>
        ) : (
          <span className="text-sm text-base-content/40 font-mono">{student.rank}</span>
        )}
      </td>

      {/* Nom + avatar */}
      <td>
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-8 h-8 rounded-xl overflow-hidden flex items-center justify-center text-xs font-black shrink-0 ${color}`}>
            {student.avatar ? (
              <img
                src={`http://localhost:8000/storage/${student.avatar}`}
                alt={student.name}
                className="w-full h-full object-cover"
              />
            ) : (
              getInitials(student.name)
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="font-semibold text-sm truncate">{student.name}</span>
              {isSelf && (
                <span className="badge badge-primary badge-xs shrink-0">Moi</span>
              )}
            </div>
            <p className="text-xs text-base-content/40 font-mono">{student.matricule}</p>
          </div>
        </div>
      </td>

      {/* Genre */}
      <td className="hidden sm:table-cell">
        <span className={`badge badge-sm badge-ghost`}>
          {student.gender === "M" ? "♂ Garçon" : "♀ Fille"}
        </span>
      </td>

      {/* Moyenne */}
      <td>
        {student.average != null ? (
          <div className="flex items-center gap-2">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${c.bg} ${c.text}`}>
              {student.average.toFixed(1)}
            </div>
            <div className="hidden md:block w-16">
              <div className="h-1.5 bg-base-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${c.text.replace("text-", "bg-")} transition-all`}
                  style={{ width: `${(student.average / 20) * 100}%` }}
                />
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
export default function MyClasse() {
  const { currentUser } = useStateContext();
  const [classeData, setClasseData] = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [isDemo,     setIsDemo]     = useState(false);
  const [search,     setSearch]     = useState("");
  const [sortBy,     setSortBy]     = useState("rank"); // rank | name | average

  // ── Fetch ────────────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchClasse = async () => {
      if (!currentUser?.id) return;
      setLoading(true);
      try {
        const res = await axiosClient.get(`/students/${currentUser.id}/classe`);
        const data = res.data;
        if (!data || !data.id) {
          setClasseData(DEMO_CLASSE);
          setIsDemo(true);
        } else {
          setClasseData(data);
        }
      } catch {
        setClasseData(DEMO_CLASSE);
        setIsDemo(true);
      } finally {
        setLoading(false);
      }
    };
    fetchClasse();
  }, [currentUser]);

  // ── Students filtrés + triés ─────────────────────────────────────────────
  const students = classeData?.students || [];

  const processed = useMemo(() => {
    let list = [...students];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.matricule?.toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      if (sortBy === "name")    return a.name.localeCompare(b.name);
      if (sortBy === "average") return (b.average ?? 0) - (a.average ?? 0);
      return (a.rank ?? 999) - (b.rank ?? 999);
    });
    return list;
  }, [students, search, sortBy]);

  // ── Stats ────────────────────────────────────────────────────────────────
  const currentStudentData = students.find(s => s.id === (currentUser?.id ?? CURRENT_STUDENT_ID));
  const girlsCount  = students.filter(s => s.gender === "F").length;
  const boysCount   = students.filter(s => s.gender === "M").length;
  const classAvg    = students.length
    ? (students.reduce((a, s) => a + (s.average ?? 0), 0) / students.filter(s => s.average != null).length)
    : 0;

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <span className="loading loading-spinner loading-lg text-primary" />
        <p className="text-base-content/50 text-sm">Chargement de la classe...</p>
      </div>
    </div>
  );

  return (
    <div className="px-10 py-6 space-y-5">

    <PageTitle title="Mes Classe" />

      {/* ── Header ────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <UserGroupIcon className="h-7 w-7 text-primary" />
            Ma Classe
          </h1>
          <p className="text-base-content/50 text-sm mt-0.5">
            {classeData?.name} — {classeData?.level}
            {classeData?.room && (
              <span className="inline-flex items-center gap-1 ml-2">
                <MapPinIcon className="h-3.5 w-3.5" />{classeData.room}
              </span>
            )}
          </p>
        </div>
        {isDemo && (
          <div className="alert alert-info py-2 text-xs shrink-0">
            <BookOpenIcon className="h-4 w-4 shrink-0" />
            Données de démonstration
          </div>
        )}
      </div>

      {/* ── Infos classe + enseignant ─────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

        {/* Ma position */}
        {currentStudentData && (
          <div className="card bg-primary/10 border-2 border-primary/30 shadow-sm">
            <div className="card-body p-4 gap-1">
              <p className="text-xs text-primary/70 font-semibold uppercase tracking-wider">Ma position</p>
              <div className="flex items-end gap-2">
                <span className="text-4xl font-black text-primary">
                  {currentStudentData.rank ?? "—"}
                </span>
                <span className="text-base-content/40 text-sm mb-0.5">/ {students.length}</span>
              </div>
              {currentStudentData.average != null && (
                <p className={`text-sm font-bold ${getAvgColor(currentStudentData.average).text}`}>
                  Moyenne : {currentStudentData.average.toFixed(1)}/20
                </p>
              )}
            </div>
          </div>
        )}

        {/* Stats classe */}
        <div className="card bg-base-100 shadow-sm border border-base-200">
          <div className="card-body p-4 gap-2">
            <p className="text-xs text-base-content/40 font-semibold uppercase tracking-wider">Effectif</p>
            <p className="text-3xl font-extrabold text-secondary">{students.length}</p>
            <div className="flex gap-3 text-xs text-base-content/50">
              <span>♂ {boysCount} garçons</span>
              <span>♀ {girlsCount} filles</span>
            </div>
          </div>
        </div>

        {/* Moyenne classe */}
        <div className="card bg-base-100 shadow-sm border border-base-200">
          <div className="card-body p-4 gap-1">
            <p className="text-xs text-base-content/40 font-semibold uppercase tracking-wider">Moy. classe</p>
            <p className={`text-3xl font-extrabold ${getAvgColor(classAvg).text}`}>
              {classAvg.toFixed(1)}
            </p>
            <div className="w-full h-1.5 bg-base-200 rounded-full overflow-hidden mt-1">
              <div
                className={`h-full rounded-full ${getAvgColor(classAvg).text.replace("text-", "bg-")} transition-all`}
                style={{ width: `${(classAvg / 20) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Enseignant titulaire */}
      {classeData?.teacher && <TeacherCard teacher={classeData.teacher} />}

      {/* ── Liste des élèves ──────────────────────────────────── */}
      <div className="card bg-base-100 shadow-sm border border-base-200 overflow-hidden">
        <div className="card-body p-0">

          {/* Header table */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-base-200">
            <h2 className="font-bold flex items-center gap-2">
              <UserGroupIcon className="h-5 w-5 text-primary" />
              Élèves de la classe
              <span className="badge badge-ghost badge-sm">{processed.length}</span>
            </h2>

            <div className="flex gap-2 flex-wrap">
              {/* Recherche */}
              <label className="input input-bordered input-sm flex items-center gap-2 focus-within:input-primary w-48">
                <MagnifyingGlassIcon className="h-4 w-4 opacity-40 shrink-0" />
                <input
                  type="text"
                  placeholder="Rechercher..."
                  className="grow"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </label>

              {/* Tri */}
              <select
                className="select select-bordered select-sm focus:select-primary"
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
              >
                <option value="rank">Trier par rang</option>
                <option value="name">Trier par nom</option>
                <option value="average">Trier par moyenne</option>
              </select>
            </div>
          </div>

          {/* Tableau */}
          <div className="overflow-x-auto">
            <table className="table table-zebra w-full">
              <thead>
                <tr className="bg-base-200/60 text-base-content/60 text-xs uppercase tracking-wider">
                  <th className="w-12 text-center">#</th>
                  <th>Élève</th>
                  <th className="hidden sm:table-cell w-28">Genre</th>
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
                  processed.map(s => (
                    <StudentRow
                      key={s.id}
                      student={s}
                      isSelf={s.id === (currentUser?.id ?? CURRENT_STUDENT_ID)}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
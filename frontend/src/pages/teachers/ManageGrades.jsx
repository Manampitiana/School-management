import { useState, useEffect, useMemo, useCallback } from "react";
import axiosClient from "../../services/axios";
import { useStateContext } from "../../contexts/ContextProvider";
import toast from "react-hot-toast";
import {
  AcademicCapIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  XMarkIcon,
  MagnifyingGlassIcon,
  RectangleStackIcon,
  ExclamationCircleIcon,
  CheckIcon,
  UserGroupIcon,
  BookOpenIcon,
  FunnelIcon,
} from "@heroicons/react/24/outline";

// ─── Constants ─────────────────────────────────────────────────────────────────
const TYPES = ["Devoir", "Examen", "Interro", "Oral", "TP"];
const TERMS = ["T1", "T2", "T3"];

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

// ─── Demo data ─────────────────────────────────────────────────────────────────
const DEMO_GRADES = [
  { id:1, student:{ id:1, name:"Andriantsoa Hery",    matricule:"STU-001" }, class_id:1, subject:"Mathématiques", title:"Devoir 1", type:"Devoir",  score:17, max_score:20, coefficient:1, term:"T1", date:"2026-02-10", comment:"Très bien" },
  { id:2, student:{ id:2, name:"Rasoa Miora",          matricule:"STU-002" }, class_id:1, subject:"Mathématiques", title:"Devoir 1", type:"Devoir",  score:14, max_score:20, coefficient:1, term:"T1", date:"2026-02-10", comment:null },
  { id:3, student:{ id:3, name:"Rakoto Feno",          matricule:"STU-003" }, class_id:1, subject:"Mathématiques", title:"Devoir 1", type:"Devoir",  score:11, max_score:20, coefficient:1, term:"T1", date:"2026-02-10", comment:"À améliorer" },
  { id:4, student:{ id:1, name:"Andriantsoa Hery",    matricule:"STU-001" }, class_id:1, subject:"Mathématiques", title:"Examen T1", type:"Examen", score:16, max_score:20, coefficient:2, term:"T1", date:"2026-02-20", comment:null },
  { id:5, student:{ id:4, name:"Randriamaro Lova",     matricule:"STU-004" }, class_id:2, subject:"Mathématiques", title:"Interro 1", type:"Interro",score:13, max_score:20, coefficient:1, term:"T1", date:"2026-02-15", comment:null },
];

const DEMO_CLASSES = [
  { id:1, name:"6ème A", students:[ {id:1,name:"Andriantsoa Hery"},{id:2,name:"Rasoa Miora"},{id:3,name:"Rakoto Feno"} ] },
  { id:2, name:"5ème A", students:[ {id:4,name:"Randriamaro Lova"},{id:5,name:"Rakotondrabe Tiana"} ] },
];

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

function getScoreColor(score, max = 20) {
  const pct = (score / max) * 100;
  if (pct >= 80) return { text:"text-success", bg:"bg-success/15", bar:"bg-success" };
  if (pct >= 70) return { text:"text-info",    bg:"bg-info/15",    bar:"bg-info"    };
  if (pct >= 50) return { text:"text-warning", bg:"bg-warning/15", bar:"bg-warning" };
  return               { text:"text-error",   bg:"bg-error/15",   bar:"bg-error"   };
}

function typeBadge(type) {
  const map = {
    Devoir: "badge-primary",  Examen:  "badge-error",
    Interro:"badge-warning",  Oral:    "badge-success",
    TP:     "badge-info",
  };
  return map[type] || "badge-ghost";
}

// ─── Avatar ────────────────────────────────────────────────────────────────────
function Avatar({ name, avatarPath }) {
  const [err, setErr] = useState(false);
  const url = avatarPath && !err ? `${BASE_URL}/storage/${avatarPath}` : null;
  return (
    <div className={`w-8 h-8 rounded-xl overflow-hidden shrink-0 flex items-center justify-center text-xs font-black ${avatarColor(name)}`}>
      {url
        ? <img src={url} alt={name} className="w-full h-full object-cover" onError={() => setErr(true)} />
        : <span>{getInitials(name)}</span>
      }
    </div>
  );
}

// ─── Modal Single Grade ────────────────────────────────────────────────────────
function SingleGradeModal({ grade, classes, teacherId, onClose, onSaved }) {
  const isEdit = !!grade;
  const today  = new Date().toISOString().split("T")[0];

  const [form, setForm] = useState({
    class_id:    grade?.class_id    ?? "",
    student_id:  grade?.student?.id ?? "",
    subject:     grade?.subject     ?? "",
    title:       grade?.title       ?? "",
    type:        grade?.type        ?? "Devoir",
    score:       grade?.score       ?? "",
    max_score:   grade?.max_score   ?? 20,
    coefficient: grade?.coefficient ?? 1,
    term:        grade?.term        ?? "T1",
    date:        grade?.date        ?? today,
    comment:     grade?.comment     ?? "",
  });
  const [errors,  setErrors]  = useState({});
  const [saving,  setSaving]  = useState(false);

  // Students avy amin'ny classe selectée
  const classStudents = useMemo(() =>
    classes.find(c => String(c.id) === String(form.class_id))?.students ?? [],
    [classes, form.class_id]
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: null }));
    // Reset student si classe change
    if (name === "class_id") setForm(p => ({ ...p, class_id: value, student_id: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const payload = { ...form, teacher_id: teacherId };
      if (isEdit) {
        await axiosClient.put(`/grades/${grade.id}`, payload);
        toast.success("Note modifiée !");
      } else {
        await axiosClient.post("/grades", payload);
        toast.success("Note ajoutée !");
      }
      onSaved();
      onClose();
    } catch (err) {
      if (err.response?.data?.errors) setErrors(err.response.data.errors);
      else toast.error("Erreur lors de la sauvegarde");
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog open className="modal modal-open">
      <div className="modal-box max-w-lg w-full">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-xl flex items-center gap-2">
            <AcademicCapIcon className="h-6 w-6 text-primary" />
            {isEdit ? "Modifier la note" : "Ajouter une note"}
          </h3>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-circle">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">

            {/* Classe */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Classe <span className="text-error">*</span></span>
              </label>
              <select name="class_id" className={`select select-bordered select-sm focus:select-primary w-full ${errors.class_id ? "select-error" : ""}`}
                value={form.class_id} onChange={handleChange} required disabled={isEdit}>
                <option value="">Choisir... ({classes.length} classes)</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name} ({c.students?.length || 0} élèves)</option>)}
              </select>
            </div>

            {/* Élève */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Élève <span className="text-error">*</span></span>
              </label>
              <select name="student_id" className={`select select-bordered select-sm focus:select-primary w-full ${errors.student_id ? "select-error" : ""}`}
                value={form.student_id} onChange={handleChange} required disabled={!form.class_id || isEdit}>
                <option value="">Choisir...</option>
                {classStudents.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>

            {/* Matière */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Matière <span className="text-error">*</span></span>
              </label>
              <input name="subject" type="text" className={`input input-bordered input-sm focus:input-primary w-full ${errors.subject ? "input-error" : ""}`}
                value={form.subject} onChange={handleChange} placeholder="Mathématiques" required />
            </div>

            {/* Titre */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Titre <span className="text-error">*</span></span>
              </label>
              <input name="title" type="text" className={`input input-bordered input-sm focus:input-primary w-full ${errors.title ? "input-error" : ""}`}
                value={form.title} onChange={handleChange} placeholder="Devoir 1" required />
            </div>

            {/* Type */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Type</span>
              </label>
              <select name="type" className="select select-bordered select-sm focus:select-primary w-full"
                value={form.type} onChange={handleChange}>
                {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            {/* Trimestre */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Trimestre</span>
              </label>
              <select name="term" className="select select-bordered select-sm focus:select-primary w-full"
                value={form.term} onChange={handleChange}>
                {TERMS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            {/* Note + Max */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Note <span className="text-error">*</span></span>
              </label>
              <div className="flex gap-1 items-center">
                <input name="score" type="number" step="0.5" min="0"
                  className={`input input-bordered input-sm focus:input-primary w-full ${errors.score ? "input-error" : ""}`}
                  value={form.score} onChange={handleChange}
                  max={form.max_score} required />
                <span className="text-base-content/40 text-sm shrink-0">/</span>
                <input name="max_score" type="number" min="1"
                  className="input input-bordered input-sm focus:input-primary w-20 shrink-0"
                  value={form.max_score} onChange={handleChange} />
              </div>
              {errors.score && <p className="text-xs text-error mt-0.5 flex items-center gap-1"><ExclamationCircleIcon className="h-3 w-3" />{errors.score[0]}</p>}
            </div>

            {/* Coef */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Coefficient</span>
              </label>
              <input name="coefficient" type="number" step="0.5" min="0.5"
                className="input input-bordered input-sm focus:input-primary w-full"
                value={form.coefficient} onChange={handleChange} />
            </div>

            {/* Date */}
            <div className="form-control col-span-2">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Date</span>
              </label>
              <input name="date" type="date"
                className="input input-bordered input-sm focus:input-primary w-full"
                value={form.date} onChange={handleChange} />
            </div>

            {/* Commentaire */}
            <div className="form-control col-span-2">
              <label className="label py-1">
                <span className="label-text font-semibold text-sm">Commentaire</span>
                <span className="label-text-alt text-base-content/40">Optionnel</span>
              </label>
              <textarea name="comment" className="textarea textarea-bordered focus:textarea-primary w-full text-sm"
                value={form.comment} onChange={handleChange} rows={2}
                placeholder="Observations sur l'élève..." />
            </div>
          </div>

          <div className="modal-action pt-1">
            <button type="button" onClick={onClose} className="btn btn-ghost btn-sm">Annuler</button>
            <button type="submit" className={`btn btn-primary btn-sm gap-1 ${saving ? "loading" : ""}`} disabled={saving}>
              {!saving && <CheckIcon className="h-4 w-4" />}
              {saving ? "Enregistrement..." : isEdit ? "Modifier" : "Ajouter"}
            </button>
          </div>
        </form>
      </div>
      <div className="modal-backdrop bg-black/40" onClick={onClose} />
    </dialog>
  );
}

// ─── Modal Bulk Grade ──────────────────────────────────────────────────────────
function BulkGradeModal({ classes, teacherId, onClose, onSaved }) {
  const today = new Date().toISOString().split("T")[0];

  const [step, setStep] = useState(1); // 1=info, 2=notes
  const [info, setInfo] = useState({
    class_id: "", subject: "", title: "", type: "Devoir",
    max_score: 20, coefficient: 1, term: "T1", date: today,
  });
  const [scores,  setScores]  = useState({}); // { studentId: { score, comment } }
  const [errors,  setErrors]  = useState({});
  const [saving,  setSaving]  = useState(false);

  const classStudents = useMemo(() =>
    classes.find(c => String(c.id) === String(info.class_id))?.students ?? [],
    [classes, info.class_id]
  );

  // Init scores quand classe change
  useEffect(() => {
    const init = {};
    classStudents.forEach(s => { init[s.id] = { score: "", comment: "" }; });
    setScores(init);
  }, [info.class_id, classStudents]);

  const handleInfo = (e) => {
    const { name, value } = e.target;
    setInfo(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: null }));
  };

  const handleScore = (studentId, field, value) => {
    setScores(p => ({ ...p, [studentId]: { ...p[studentId], [field]: value } }));
  };

  // Moyenne live
  const liveAvg = useMemo(() => {
    const filled = Object.values(scores).filter(s => s.score !== "" && !isNaN(parseFloat(s.score)));
    if (!filled.length) return null;
    return (filled.reduce((a, s) => a + parseFloat(s.score), 0) / filled.length).toFixed(2);
  }, [scores]);

  const filledCount = Object.values(scores).filter(s => s.score !== "").length;

  const handleSubmit = async () => {
    const gradesArr = classStudents
      .filter(s => scores[s.id]?.score !== "" && scores[s.id]?.score != null)
      .map(s => ({
        student_id: s.id,
        score:      parseFloat(scores[s.id].score),
        comment:    scores[s.id].comment || null,
      }));

    if (!gradesArr.length) {
      toast.error("Aucune note saisie");
      return;
    }

    setSaving(true);
    try {
      await axiosClient.post("/grades/bulk", {
        ...info,
        teacher_id: teacherId,
        grades:     gradesArr,
      });
      toast.success(`${gradesArr.length} notes ajoutées !`);
      onSaved();
      onClose();
    } catch (err) {
      if (err.response?.data?.errors) setErrors(err.response.data.errors);
      else toast.error("Erreur lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog open className="modal modal-open">
      <div className="modal-box max-w-2xl w-full">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-xl flex items-center gap-2">
            <UserGroupIcon className="h-6 w-6 text-secondary" />
            Saisie en masse
          </h3>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-circle">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Steps indicator */}
        <ul className="steps steps-horizontal w-full mb-5 text-xs">
          <li className={`step ${step >= 1 ? "step-primary" : ""}`}>Informations</li>
          <li className={`step ${step >= 2 ? "step-primary" : ""}`}>Notes</li>
        </ul>

        {/* ── Step 1 — Infos ── */}
        {step === 1 && (
          <div className="grid grid-cols-2 gap-3">
            <div className="form-control">
              <label className="label py-1"><span className="label-text font-semibold text-sm">Classe <span className="text-error">*</span></span></label>
              <select name="class_id" className={`select select-bordered select-sm focus:select-primary w-full ${errors.class_id ? "select-error" : ""}`}
                value={info.class_id} onChange={handleInfo} required>
                <option value="">Choisir... ({classes.length} classes)</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name} ({c.students?.length || 0} élèves)</option>)}
              </select>
            </div>

            <div className="form-control">
              <label className="label py-1"><span className="label-text font-semibold text-sm">Matière <span className="text-error">*</span></span></label>
              <input name="subject" type="text" className="input input-bordered input-sm focus:input-primary w-full"
                value={info.subject} onChange={handleInfo} placeholder="Mathématiques" required />
            </div>

            <div className="form-control col-span-2">
              <label className="label py-1"><span className="label-text font-semibold text-sm">Titre <span className="text-error">*</span></span></label>
              <input name="title" type="text" className="input input-bordered input-sm focus:input-primary w-full"
                value={info.title} onChange={handleInfo} placeholder="Devoir 1, Examen T1..." required />
            </div>

            <div className="form-control">
              <label className="label py-1"><span className="label-text font-semibold text-sm">Type</span></label>
              <select name="type" className="select select-bordered select-sm focus:select-primary w-full" value={info.type} onChange={handleInfo}>
                {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div className="form-control">
              <label className="label py-1"><span className="label-text font-semibold text-sm">Trimestre</span></label>
              <select name="term" className="select select-bordered select-sm focus:select-primary w-full" value={info.term} onChange={handleInfo}>
                {TERMS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div className="form-control">
              <label className="label py-1"><span className="label-text font-semibold text-sm">Note max</span></label>
              <input name="max_score" type="number" min="1"
                className="input input-bordered input-sm focus:input-primary w-full"
                value={info.max_score} onChange={handleInfo} />
            </div>

            <div className="form-control">
              <label className="label py-1"><span className="label-text font-semibold text-sm">Coeff.</span></label>
              <input name="coefficient" type="number" step="0.5" min="0.5"
                className="input input-bordered input-sm focus:input-primary w-full"
                value={info.coefficient} onChange={handleInfo} />
            </div>

            <div className="form-control col-span-2">
              <label className="label py-1"><span className="label-text font-semibold text-sm">Date</span></label>
              <input name="date" type="date" className="input input-bordered input-sm focus:input-primary w-full" value={info.date} onChange={handleInfo} />
            </div>
          </div>
        )}

        {/* ── Step 2 — Notes ── */}
        {step === 2 && (
          <div>
            {/* Live stats */}
            <div className="flex items-center gap-4 p-3 bg-base-200/50 rounded-xl mb-4 text-sm">
              <span className="text-base-content/50 font-medium">{info.title} · {info.subject} · {info.term}</span>
              <span className="ml-auto flex items-center gap-2">
                <span className="text-base-content/40">{filledCount}/{classStudents.length} notes</span>
                {liveAvg && (
                  <span className={`font-bold ${parseFloat(liveAvg) >= 10 ? "text-success" : "text-error"}`}>
                    Moy: {liveAvg}
                  </span>
                )}
              </span>
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {classStudents.map(s => {
                const sc = scores[s.id] ?? { score: "", comment: "" };
                const scoreNum = parseFloat(sc.score);
                const c = !isNaN(scoreNum) ? getScoreColor(scoreNum, info.max_score) : null;

                return (
                  <div key={s.id} className="flex items-center gap-3 p-2.5 bg-base-200/30 rounded-xl hover:bg-base-200/60 transition-colors">
                    <Avatar name={s.name} avatarPath={s.avatar} />
                    <span className="flex-1 text-sm font-semibold truncate min-w-0">{s.name}</span>

                    {/* Note */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <input
                        type="number" step="0.5" min="0" max={info.max_score}
                        className={`input input-bordered input-xs w-16 text-center font-bold focus:input-primary ${c ? c.text : ""}`}
                        value={sc.score}
                        placeholder="—"
                        onChange={e => handleScore(s.id, "score", e.target.value)}
                      />
                      <span className="text-xs text-base-content/40">/{info.max_score}</span>
                    </div>

                    {/* Commentaire */}
                    <input
                      type="text"
                      className="input input-bordered input-xs w-28 focus:input-primary hidden sm:block"
                      value={sc.comment}
                      placeholder="Commentaire..."
                      onChange={e => handleScore(s.id, "comment", e.target.value)}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="modal-action pt-3 border-t border-base-200 mt-4">
          <button onClick={onClose} className="btn btn-ghost btn-sm">Annuler</button>
          {step === 1 ? (
            <button
              className="btn btn-secondary btn-sm gap-1"
              disabled={!info.class_id || !info.subject || !info.title}
              onClick={() => setStep(2)}
            >
              Suivant →
            </button>
          ) : (
            <>
              <button onClick={() => setStep(1)} className="btn btn-ghost btn-sm">← Retour</button>
              <button
                onClick={handleSubmit}
                className={`btn btn-primary btn-sm gap-1 ${saving ? "loading" : ""}`}
                disabled={saving || filledCount === 0}
              >
                {!saving && <CheckIcon className="h-4 w-4" />}
                {saving ? "Enregistrement..." : `Enregistrer (${filledCount})`}
              </button>
            </>
          )}
        </div>
      </div>
      <div className="modal-backdrop bg-black/40" onClick={onClose} />
    </dialog>
  );
}

// ─── Page principale ───────────────────────────────────────────────────────────
export default function ManageGrades() {
  const { currentUser } = useStateContext();

  const [grades,       setGrades]       = useState([]);
  const [classes,      setClasses]      = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [isDemo,       setIsDemo]       = useState(false);

  // Modals
  const [modalSingle,  setModalSingle]  = useState(false);
  const [modalBulk,    setModalBulk]    = useState(false);
  const [modalEdit,    setModalEdit]    = useState(null);
  const [deleteConfirm,setDeleteConfirm]= useState(null);
  const [deleting,     setDeleting]     = useState(false);

  // Filtres
  const [search,       setSearch]       = useState("");
  const [filterClass,  setFilterClass]  = useState("");
  const [filterTerm,   setFilterTerm]   = useState("");
  const [filterType,   setFilterType]   = useState("");

  // ── Fetch grades + classes ─────────────────────────────────────────────────
  const fetchGrades = useCallback(async () => {
    if (!currentUser?.id) return;
    try {
      const { data } = await axiosClient.get("/grades", {
        params: { teacher_id: currentUser.id }
      });
      if (!Array.isArray(data) || data.length === 0) {
        setGrades(DEMO_GRADES);
        setIsDemo(true);
      } else {
        setGrades(data);
        setIsDemo(false);
      }
    } catch {
      setGrades(DEMO_GRADES);
      setIsDemo(true);
    }
  }, [currentUser]);

  const fetchClasses = useCallback(async () => {
    if (!currentUser?.id) return;
    try {
      const { data } = await axiosClient.get(`/teachers/${currentUser.id}/schedule`);
      // console.log('Teacher schedule data:', data);
      if (Array.isArray(data) && data.length > 0) {
        const withStudents = await Promise.all(
          data.map(async (c) => {
            try {
              const res = await axiosClient.get(`/classes/${c.id}`);
              // console.log(`Class ${c.name} (${c.id}) students:`, res.data.students);
              return { 
                id: c.id, 
                name: c.name, 
                students: Array.isArray(res.data.students) ? res.data.students : [] 
              };
            } catch (err) {
              console.error(`Error fetching class ${c.id}:`, err);
              return { id: c.id, name: c.name, students: [] };
            }
          })
        );
        // console.log('Final classes with students:', withStudents);
        setClasses(withStudents);
      } else {
        console.log('No schedule data');
        setClasses([]);
      }
    } catch (err) {
      console.error('Error fetching classes:', err);
      setClasses([]);
    }
  }, [currentUser]);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchGrades(), fetchClasses()])
      .finally(() => setLoading(false));
  }, [fetchGrades, fetchClasses]);

  // ── Filtrage ───────────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    let list = [...grades];
    if (filterClass) list = list.filter(g => String(g.class_id) === filterClass);
    if (filterTerm)  list = list.filter(g => g.term === filterTerm);
    if (filterType)  list = list.filter(g => g.type === filterType);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(g =>
        g.student?.name?.toLowerCase().includes(q) ||
        g.subject?.toLowerCase().includes(q) ||
        g.title?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [grades, filterClass, filterTerm, filterType, search]);

  // ── Classes disponibles dans les grades ────────────────────────────────────
  const gradeClasses = useMemo(() => {
    const map = new Map();
    grades.forEach(g => {
      if (g.class_id) {
        const cls = classes.find(c => c.id === g.class_id);
        if (cls) map.set(g.class_id, cls.name);
      }
    });
    return [...map.entries()].map(([id, name]) => ({ id, name }));
  }, [grades, classes]);

  // ── Stats ──────────────────────────────────────────────────────────────────
  const avgScore = useMemo(() => {
    if (!grades.length) return null;
    return (grades.reduce((a, g) => a + (g.score ?? 0), 0) / grades.length).toFixed(2);
  }, [grades]);

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await axiosClient.delete(`/grades/${id}`);
      setGrades(p => p.filter(g => g.id !== id));
      toast.success("Note supprimée");
      setDeleteConfirm(null);
    } catch {
      toast.error("Erreur lors de la suppression");
    } finally {
      setDeleting(false);
    }
  };

  const resetFilters = () => { setSearch(""); setFilterClass(""); setFilterTerm(""); setFilterType(""); };
  const hasFilters   = search || filterClass || filterTerm || filterType;

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <span className="loading loading-spinner loading-lg text-primary" />
        <p className="text-base-content/50 text-sm">Chargement des notes...</p>
      </div>
    </div>
  );

  return (
    <div className="px-10 py-8 space-y-5">

      {/* ── Header ────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <AcademicCapIcon className="h-7 w-7 text-primary" />
            Gestion des Notes
          </h1>
          <p className="text-base-content/50 text-sm mt-0.5">
            {grades.length} note{grades.length > 1 ? "s" : ""} enregistrée{grades.length > 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex gap-2">
          {isDemo && (
            <div className="alert alert-info py-2 text-xs">
              <BookOpenIcon className="h-4 w-4 shrink-0" />
              Démo
            </div>
          )}
          <button onClick={() => setModalBulk(true)}  className="btn btn-secondary btn-sm gap-1">
            <UserGroupIcon className="h-4 w-4" /> Saisie en masse
          </button>
          <button onClick={() => setModalSingle(true)} className="btn btn-primary btn-sm gap-1">
            <PlusIcon className="h-4 w-4" /> Ajouter une note
          </button>
        </div>
      </div>

      {/* ── Stats 4 cards ─────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="card bg-base-100 shadow-sm border border-base-200">
          <div className="card-body p-4 gap-0.5">
            <p className="text-xs text-base-content/40 font-medium">Notes total</p>
            <p className="text-3xl font-extrabold text-primary">{grades.length}</p>
          </div>
        </div>
        <div className="card bg-base-100 shadow-sm border border-base-200">
          <div className="card-body p-4 gap-0.5">
            <p className="text-xs text-base-content/40 font-medium">Classes</p>
            <p className="text-3xl font-extrabold text-secondary">{gradeClasses.length}</p>
          </div>
        </div>
        <div className="card bg-base-100 shadow-sm border border-base-200">
          <div className="card-body p-4 gap-0.5">
            <p className="text-xs text-base-content/40 font-medium">Moyenne générale</p>
            {avgScore ? (
              <p className={`text-3xl font-extrabold ${parseFloat(avgScore) >= 10 ? "text-success" : "text-error"}`}>
                {avgScore}
              </p>
            ) : <p className="text-3xl font-extrabold text-base-content/20">—</p>}
          </div>
        </div>
        <div className="card bg-base-100 shadow-sm border border-base-200">
          <div className="card-body p-4 gap-0.5">
            <p className="text-xs text-base-content/40 font-medium">Évaluations</p>
            <p className="text-3xl font-extrabold text-info">
              {[...new Set(grades.map(g => g.title))].length}
            </p>
          </div>
        </div>
      </div>

      {/* ── Filtres ───────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-2 items-center">
        <label className="input input-bordered input-sm flex items-center gap-2 focus-within:input-primary flex-1 min-w-48">
          <MagnifyingGlassIcon className="h-4 w-4 opacity-40 shrink-0" />
          <input type="text" placeholder="Rechercher élève, matière, titre..."
            className="grow" value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch("")}><XMarkIcon className="h-4 w-4 opacity-40 hover:opacity-100" /></button>}
        </label>

        {gradeClasses.length > 1 && (
          <select className="select select-bordered select-sm focus:select-primary"
            value={filterClass} onChange={e => setFilterClass(e.target.value)}>
            <option value="">Toutes classes</option>
            {gradeClasses.map(c => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
          </select>
        )}

        <select className="select select-bordered select-sm focus:select-primary"
          value={filterTerm} onChange={e => setFilterTerm(e.target.value)}>
          <option value="">Tous trimestres</option>
          {TERMS.map(t => <option key={t} value={t}>{t}</option>)}
        </select>

        <select className="select select-bordered select-sm focus:select-primary"
          value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="">Tous types</option>
          {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>

        {hasFilters && (
          <button onClick={resetFilters} className="btn btn-ghost btn-sm gap-1 text-base-content/50">
            <XMarkIcon className="h-4 w-4" /> Reset
          </button>
        )}
      </div>

      {/* ── Tableau ───────────────────────────────────────────── */}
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
            <table className="table table-zebra w-full">
              <thead>
                <tr className="bg-base-200/60 text-base-content/60 text-xs uppercase tracking-wider">
                  <th>Élève</th>
                  <th className="hidden sm:table-cell">Évaluation</th>
                  <th className="hidden md:table-cell w-20">Type</th>
                  <th className="hidden lg:table-cell w-16">Trim.</th>
                  <th className="w-28">Note</th>
                  <th className="w-24 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-base-content/40">
                      <AcademicCapIcon className="h-10 w-10 mx-auto mb-2 opacity-30" />
                      <p>Aucune note trouvée</p>
                    </td>
                  </tr>
                ) : (
                  filtered.map(g => {
                    const c = getScoreColor(g.score, g.max_score);
                    return (
                      <tr key={g.id} className="hover:bg-base-200/30 transition-colors group">
                        {/* Élève */}
                        <td>
                          <div className="flex items-center gap-2 min-w-0">
                            <Avatar name={g.student?.name ?? "?"} avatarPath={g.student?.avatar} />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold truncate">{g.student?.name ?? "—"}</p>
                              <p className="text-xs text-base-content/40 font-mono">{g.student?.matricule}</p>
                            </div>
                          </div>
                        </td>

                        {/* Évaluation */}
                        <td className="hidden sm:table-cell max-w-[170px]">
                          <p className="text-sm font-semibold truncate">{g.title}</p>
                          <p className="text-xs text-base-content/40 truncate">{g.subject}</p>
                        </td>

                        {/* Type */}
                        <td className="hidden md:table-cell">
                          <span className={`badge badge-sm ${typeBadge(g.type)}`}>{g.type}</span>
                        </td>

                        {/* Trimestre */}
                        <td className="hidden lg:table-cell">
                          <span className="badge badge-ghost badge-sm">{g.term}</span>
                        </td>

                        {/* Note */}
                        <td>
                          <div className="flex items-center gap-2">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${c.bg} ${c.text}`}>
                              {g.score}
                            </div>
                            <div className="hidden lg:block w-12">
                              <div className="h-1.5 bg-base-200 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${c.bar}`}
                                  style={{ width:`${(g.score / g.max_score) * 100}%` }} />
                              </div>
                              <p className="text-xs text-base-content/30 mt-0.5">/{g.max_score}</p>
                            </div>
                          </div>
                        </td>

                        {/* Actions */}
                        <td>
                          <div className="flex gap-1 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => setModalEdit(g)}
                              className="btn btn-ghost btn-xs text-info">
                              <PencilSquareIcon className="h-4 w-4" />
                            </button>
                            <button onClick={() => setDeleteConfirm(g)}
                              className="btn btn-ghost btn-xs text-error">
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
          </div>

          {filtered.length > 0 && (
            <div className="px-4 py-2 border-t border-base-200 text-xs text-base-content/40">
              {filtered.length} note{filtered.length > 1 ? "s" : ""} affichée{filtered.length > 1 ? "s" : ""}
              {grades.length !== filtered.length && ` sur ${grades.length}`}
            </div>
          )}
        </div>
      </div>

      {/* ── Modals ───────────────────────────────────────────── */}
      {modalSingle && (
        <SingleGradeModal
          classes={classes}
          teacherId={currentUser?.id}
          onClose={() => setModalSingle(false)}
          onSaved={fetchGrades}
        />
      )}
      {modalEdit && (
        <SingleGradeModal
          grade={modalEdit}
          classes={classes}
          teacherId={currentUser?.id}
          onClose={() => setModalEdit(null)}
          onSaved={fetchGrades}
        />
      )}
      {modalBulk && (
        <BulkGradeModal
          classes={classes}
          teacherId={currentUser?.id}
          onClose={() => setModalBulk(false)}
          onSaved={fetchGrades}
        />
      )}

      {/* ── Delete confirm ────────────────────────────────────── */}
      {deleteConfirm && (
        <dialog open className="modal modal-open">
          <div className="modal-box max-w-sm">
            <div className="flex flex-col items-center text-center gap-3 py-2">
              <div className="p-3 bg-error/10 rounded-full">
                <TrashIcon className="h-8 w-8 text-error" />
              </div>
              <h3 className="font-bold text-lg">Supprimer la note ?</h3>
              <p className="text-sm text-base-content/60">
                <strong>{deleteConfirm.student?.name}</strong> ·{" "}
                {deleteConfirm.title} · <strong>{deleteConfirm.score}/{deleteConfirm.max_score}</strong>
              </p>
            </div>
            <div className="modal-action justify-center gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="btn btn-ghost" disabled={deleting}>
                Annuler
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm.id)}
                className={`btn btn-error gap-2 ${deleting ? "loading" : ""}`}
                disabled={deleting}
              >
                {!deleting && <TrashIcon className="h-4 w-4" />}
                {deleting ? "Suppression..." : "Supprimer"}
              </button>
            </div>
          </div>
          <div className="modal-backdrop bg-black/40" onClick={() => !deleting && setDeleteConfirm(null)} />
        </dialog>
      )}
    </div>
  );
}

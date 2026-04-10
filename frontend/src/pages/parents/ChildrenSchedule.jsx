import React, { useEffect, useState, useMemo } from "react";
import axiosClient from "../../services/axios";
import toast from "react-hot-toast";
import {
  CalendarDaysIcon,
  ClockIcon,
  BookOpenIcon,
  UserIcon,
  MapPinIcon,
  TableCellsIcon,
  ListBulletIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  AcademicCapIcon,
} from "@heroicons/react/24/outline";
import PageTitle from "../../components/PageTitle";

// Importe ireo composants GridView, ListView, CourseCard, ary helpers avy amin'ny MySchedule
// Na avereno eto izy ireo mba tsy hiverimberina. Fa tsara ny mamindra azy any amin'ny rakitra iray (ex: ScheduleComponents.jsx)
// Fa ho tsotra dia afaka mamerina mampiasa azy eto amin'ny alalan'ny copie.

// ─── Config ───────────────────────────────────────────────────────────────────
const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

const HOURS = [
  "07:00", "08:00", "09:00", "10:00", "11:00",
  "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"
];

const SUBJECT_COLORS = [
  { bg: "bg-primary/15", border: "border-primary/40", text: "text-primary", dot: "bg-primary" },
  { bg: "bg-secondary/15", border: "border-secondary/40", text: "text-secondary", dot: "bg-secondary" },
  { bg: "bg-accent/15", border: "border-accent/40", text: "text-accent", dot: "bg-accent" },
  { bg: "bg-success/15", border: "border-success/40", text: "text-success", dot: "bg-success" },
  { bg: "bg-warning/15", border: "border-warning/40", text: "text-warning", dot: "bg-warning" },
  { bg: "bg-info/15", border: "border-info/40", text: "text-info", dot: "bg-info" },
  { bg: "bg-error/15", border: "border-error/40", text: "text-error", dot: "bg-error" },
];

function getColorObject(colorName) {
  const found = SUBJECT_COLORS.find(c =>
    c.bg.includes(`bg-${colorName}`)
  );
  return found || SUBJECT_COLORS[0];
}

function timeToMinutes(t) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

// ─── CourseCard ───────────────────────────────────────────────────────────────
function CourseCard({ item }) {
  const colorName = item.color || "primary";

  return (
    <div className={`flex items-start gap-3 p-3 rounded-xl border 
      bg-${colorName}/15 border-${colorName}/40 hover:shadow-sm transition-shadow`}
    >
      <div className={`w-1 self-stretch rounded-full bg-${colorName} shrink-0`} />
      <div className="flex-1 min-w-0">
        <p className={`font-bold text-sm text-${colorName}`}>{item.subject}</p>
        <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1">
          <span className="flex items-center gap-1 text-xs text-base-content/50">
            <ClockIcon className="h-3 w-3" />
            {item.start_time} – {item.end_time}
          </span>
          {item.teacher_name && (
            <span className="flex items-center gap-1 text-xs text-base-content/50">
              <UserIcon className="h-3 w-3" />
              {item.teacher_name}
            </span>
          )}
          {item.room && (
            <span className="flex items-center gap-1 text-xs text-base-content/50">
              <MapPinIcon className="h-3 w-3" />
              {item.room}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── ListView ─────────────────────────────────────────────────────────────────
function ListView({ schedule, activeDayIdx }) {
  const byDay = useMemo(() => {
    const map = {};
    DAYS.forEach(d => { map[d] = []; });
    schedule.forEach(item => {
      if (map[item.day]) map[item.day].push(item);
    });
    Object.keys(map).forEach(d => {
      map[d].sort((a, b) => timeToMinutes(a.start_time) - timeToMinutes(b.start_time));
    });
    return map;
  }, [schedule]);

  const today = DAYS[activeDayIdx];

  return (
    <div className="space-y-4">
      {byDay[today]?.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="badge badge-primary badge-sm font-semibold">{today}</span>
            <span className="text-xs text-base-content/40">{byDay[today].length} cours</span>
          </div>
          <div className="space-y-2">
            {byDay[today].map(item => (
              <CourseCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      )}

      {DAYS.filter(d => d !== today).map(day => (
        byDay[day]?.length > 0 && (
          <div key={day}>
            <div className="flex items-center gap-2 mb-2">
              <span className="badge badge-ghost badge-sm font-semibold text-base-content/50">{day}</span>
              <span className="text-xs text-base-content/40">{byDay[day].length} cours</span>
            </div>
            <div className="space-y-2">
              {byDay[day].map(item => (
                <CourseCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        )
      ))}
    </div>
  );
}

// ─── GridView ─────────────────────────────────────────────────────────────────
function GridView({ schedule, activeDayIdx }) {
  const [mobileDay, setMobileDay] = useState(activeDayIdx);

  const byDay = useMemo(() => {
    const map = {};
    DAYS.forEach(d => { map[d] = []; });
    schedule.forEach(item => {
      if (map[item.day]) map[item.day].push(item);
    });
    return map;
  }, [schedule]);

  const minH = timeToMinutes("07:00");
  const totalH = timeToMinutes("18:00") - minH;

  const getStyle = (item) => {
    const top = ((timeToMinutes(item.start_time) - minH) / totalH) * 100;
    const height = ((timeToMinutes(item.end_time) - timeToMinutes(item.start_time)) / totalH) * 100;
    return { top: `${top}%`, height: `${height}%` };
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3 lg:hidden">
        <button
          className="btn btn-ghost btn-sm btn-circle"
          onClick={() => setMobileDay(d => Math.max(0, d - 1))}
          disabled={mobileDay === 0}
        >
          <ChevronLeftIcon className="h-4 w-4" />
        </button>
        <span className="font-bold text-sm">{DAYS[mobileDay]}</span>
        <button
          className="btn btn-ghost btn-sm btn-circle"
          onClick={() => setMobileDay(d => Math.min(DAYS.length - 1, d + 1))}
          disabled={mobileDay === DAYS.length - 1}
        >
          <ChevronRightIcon className="h-4 w-4" />
        </button>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[600px]">
          <div className="grid gap-0 mb-1" style={{ gridTemplateColumns: `60px repeat(6, 1fr)` }}>
            <div />
            {DAYS.map((day, i) => (
              <div
                key={day}
                className={`text-center py-2 text-xs font-bold rounded-lg mx-0.5 ${i === activeDayIdx
                    ? 'bg-primary text-primary-content'
                    : 'text-base-content/50 bg-base-200/50'
                  }`}
              >
                {day.slice(0, 3).toUpperCase()}
              </div>
            ))}
          </div>

          <div className="grid gap-0 relative" style={{ gridTemplateColumns: `60px repeat(6, 1fr)`, height: '600px' }}>
            <div className="relative">
              {HOURS.map(h => (
                <div
                  key={h}
                  className="absolute w-full text-right pr-2 text-xs text-base-content/30 font-mono"
                  style={{ top: `${((timeToMinutes(h) - minH) / totalH) * 100}%`, transform: 'translateY(-50%)' }}
                >
                  {h}
                </div>
              ))}
            </div>

            {DAYS.map((day) => (
              <div key={day} className="relative mx-0.5">
                {byDay[day]?.map(item => {
                  const color = getColorObject(item.color || "primary");
                  const style = getStyle(item);

                  return (
                    <div
                      key={item.id}
                      className={`absolute inset-x-0.5 rounded-lg border ${color.bg} ${color.border} overflow-hidden`}
                      style={style}
                    >
                      <div className={`h-1 w-full ${color.dot}`} />
                      <div className="px-1.5 py-1">
                        <p className={`font-bold text-xs leading-tight ${color.text} truncate`}>
                          {item.subject}
                        </p>
                        <p className="flex items-center gap-1 text-xs text-base-content/40 truncate">
                          <ClockIcon className="h-3 w-3" />
                          {item.start_time} – {item.end_time}
                        </p>
                        {item.teacher_name && (
                          <span className="flex items-center gap-1 text-xs text-base-content/50">
                            <UserIcon className="h-3 w-3" />
                            {item.teacher_name}
                          </span>
                        )}
                        {item.room && (
                          <span className="flex items-center gap-1 text-xs text-base-content/50">
                            <MapPinIcon className="h-3 w-3" />
                            {item.room}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Page principale ──────────────────────────────────────────────────────────
export default function ChildrenSchedule() {
  const [children, setChildren] = useState([]); // lisitry ny zanaka
  const [selectedChildId, setSelectedChildId] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [loadingChildren, setLoadingChildren] = useState(true);
  const [loadingSchedule, setLoadingSchedule] = useState(false);
  const [view, setView] = useState("grid");
  const [className, setClassName] = useState("");

  const todayIdx = useMemo(() => {
    const d = new Date().getDay();
    const map = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 0: 0 };
    return map[d] ?? 0;
  }, []);

  // Maka ny lisitry ny zanaka
  useEffect(() => {
    axiosClient.get('/parent/children')
      .then(res => {
        setChildren(res.data);
        if (res.data.length > 0) {
          setSelectedChildId(res.data[0].id); // safidio voalohany
        }
      })
      .catch(() => toast.error("Tsy voafafa ny lisitry ny zanaka"))
      .finally(() => setLoadingChildren(false));
  }, []);

  // Maka ny fandaharam-pianarana rehefa misy selectedChildId
  useEffect(() => {
    if (!selectedChildId) return;
    setLoadingSchedule(true);
    axiosClient.get(`/students/${selectedChildId}/schedule`)
      .then(res => {
        setSchedule(Array.isArray(res.data.schedule) ? res.data.schedule : []);
        setClassName(res.data.class_name || "");
      })
      .catch(() => {
        toast.error("Tsy voafafa ny fandaharam-pianarana");
        setSchedule([]);
        setClassName("");
      })
      .finally(() => setLoadingSchedule(false));
  }, [selectedChildId]);

  // Rehefa miova ny zanaka dia avereno jerena ny legende
  const legendSubjects = useMemo(() => {
    const map = {};
    schedule.forEach(item => {
      if (!map[item.subject]) {
        map[item.subject] = item.color || "primary";
      }
    });
    return map;
  }, [schedule]);

  const stats = useMemo(() => {
    const total = schedule.length;
    const todayName = new Date().toLocaleDateString("fr-FR", { weekday: "long" });
    const todayCourses = schedule.filter(
      (item) => item.day.toLowerCase() === todayName.toLowerCase()
    ).length;
    const totalHours = schedule.reduce((acc, item) => {
      const start = new Date(`1970-01-01T${item.start_time}`);
      const end = new Date(`1970-01-01T${item.end_time}`);
      return acc + (end - start) / 1000 / 60 / 60;
    }, 0);
    return { total, todayCourses, totalHours };
  }, [schedule]);

  if (loadingChildren) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  if (children.length === 0) {
    return (
      <div className="p-6 text-center">
        <AcademicCapIcon className="h-16 w-16 mx-auto text-base-content/20 mb-3" />
        <h2 className="text-xl font-semibold">Aucun élève associé</h2>
        <p className="text-base-content/50">Si cela semble incorrect, veuillez contacter l'administrateur.</p>
      </div>
    );
  }

  const selectedChild = children.find(c => c.id === selectedChildId);

  return (
    <div className="px-10 py-6 space-y-5">
      <PageTitle title="L'emploi du temps de mon enfant" />
      {/* Header sy selector zanaka */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <CalendarDaysIcon className="h-6 w-6 text-primary" />
          L'emploi du temps de mon enfant
        </h1>
        <div className="join">
          <button onClick={() => setView("grid")}
            className={`join-item btn btn-sm ${view === "grid" ? "btn-primary" : "btn-ghost"}`}>
            <TableCellsIcon className="h-4 w-4" />
          </button>
          <button onClick={() => setView("list")}
            className={`join-item btn btn-sm ${view === "list" ? "btn-primary" : "btn-ghost"}`}>
            <ListBulletIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Selector zanaka */}
      <div className="flex items-center gap-4 flex-wrap">
        <span className="text-sm font-medium text-base-content/70">Sélectionnez l'élève :</span>
        <select
          className="select select-bordered select-sm focus:select-primary w-full max-w-xs"
          value={selectedChildId || ''}
          onChange={(e) => setSelectedChildId(Number(e.target.value))}
        >
          {children.map(child => (
            <option key={child.id} value={child.id}>{child.name}</option>
          ))}
        </select>
      </div>

      {loadingSchedule ? (
        <div className="flex justify-center py-8">
          <span className="loading loading-spinner loading-md text-primary" />
        </div>
      ) : (
        <>
          <p className="text-sm text-base-content/70 mb-4">
            Elève : <span className="font-semibold">{selectedChild?.name}</span> | 
            Classe : <span className="font-semibold">{className}</span>
          </p>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="stat bg-base-100 rounded-xl border border-base-200">
              <div className="stat-title text-xs">Total cours</div>
              <div className="stat-value text-primary">{stats.total}</div>
            </div>
            <div className="stat bg-base-100 rounded-xl border border-base-200">
              <div className="stat-title text-xs">Aujourd'hui</div>
              <div className="stat-value text-secondary">{stats.todayCourses}</div>
            </div>
            <div className="stat bg-base-100 rounded-xl border border-base-200">
              <div className="stat-title text-xs">Heures totales</div>
              <div className="stat-value text-accent">{stats.totalHours.toFixed(1)}h</div>
            </div>
          </div>

          {/* Légende matières */}
          {Object.keys(legendSubjects).length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4 pb-4 border-b border-base-200">
              {Object.entries(legendSubjects).map(([subject, color]) => (
                <div
                  key={subject}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium 
                  bg-${color}/15 text-${color} border border-${color}/40`}
                >
                  <div className={`w-1.5 h-1.5 rounded-full bg-${color}`} />
                  {subject}
                </div>
              ))}
            </div>
          )}

          {schedule.length === 0 ? (
            <div className="text-center py-12 text-base-content/40">
              <CalendarDaysIcon className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">Aucun emploi du temps disponible pour cet élève.</p>
            </div>
          ) : (
            view === "grid"
              ? <GridView schedule={schedule} activeDayIdx={todayIdx} />
              : <ListView schedule={schedule} activeDayIdx={todayIdx} />
          )}
        </>
      )}
    </div>
  );
}
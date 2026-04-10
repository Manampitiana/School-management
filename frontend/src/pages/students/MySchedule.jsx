import React, { useEffect, useState, useMemo } from "react";
import axiosClient from "../../services/axios";
import { useStateContext } from "../../contexts/ContextProvider";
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

// ─── Config ───────────────────────────────────────────────────────────────────
const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

const HOURS = [
  "07:00", "08:00", "09:00", "10:00", "11:00",
  "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"
];

// Couleurs prédéfinies (NE CHANGE PAS LE DESIGN)
const SUBJECT_COLORS = [
  { bg: "bg-primary/15", border: "border-primary/40", text: "text-primary", dot: "bg-primary" },
  { bg: "bg-secondary/15", border: "border-secondary/40", text: "text-secondary", dot: "bg-secondary" },
  { bg: "bg-accent/15", border: "border-accent/40", text: "text-accent", dot: "bg-accent" },
  { bg: "bg-success/15", border: "border-success/40", text: "text-success", dot: "bg-success" },
  { bg: "bg-warning/15", border: "border-warning/40", text: "text-warning", dot: "bg-warning" },
  { bg: "bg-info/15", border: "border-info/40", text: "text-info", dot: "bg-info" },
  { bg: "bg-error/15", border: "border-error/40", text: "text-error", dot: "bg-error" },
];

// 🔥 Correction: mapper ny color string avy amin'ny DB ho object
function getColorObject(colorName) {
  const found = SUBJECT_COLORS.find(c =>
    c.bg.includes(`bg-${colorName}`)
  );
  return found || SUBJECT_COLORS[0];
}

// ─── Helper: heure → position en % ───────────────────────────────────────────
function timeToMinutes(t) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

// ─── Carte cours (vue liste) ──────────────────────────────────────────────────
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

// ─── Vue Liste ────────────────────────────────────────────────────────────────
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

// ─── Vue Grille ───────────────────────────────────────────────────────────────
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
export default function MySchedule() {
  const { currentUser } = useStateContext();
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("grid");
  const [className, setClassName] = useState("");

  const todayIdx = useMemo(() => {
    const d = new Date().getDay();
    const map = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 0: 0 };
    return map[d] ?? 0;
  }, []);

  useEffect(() => {
    const fetchSchedule = async () => {
      if (!currentUser?.id) return;
      try {
        const res = await axiosClient.get(`/students/${currentUser.id}/schedule`);
        // res.data.schedule no array tena ilaina
        setSchedule(Array.isArray(res.data.schedule) ? res.data.schedule : []);
        setClassName(res.data.class_name || "");
      } catch (error) {
        console.error(error);
        setSchedule([]);
        setClassName("");
      } finally {
        setLoading(false);
      }
    };
    fetchSchedule();
  }, [currentUser]);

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
  
    const todayName = new Date().toLocaleDateString("fr-FR", {
      weekday: "long",
    });
  
    const todayCourses = schedule.filter(
      (item) => item.day.toLowerCase() === todayName.toLowerCase()
    ).length;
  
    const totalHours = schedule.reduce((acc, item) => {
      const start = new Date(`1970-01-01T${item.start_time}`);
      const end = new Date(`1970-01-01T${item.end_time}`);
      return acc + (end - start) / 1000 / 60 / 60;
    }, 0);
  
    return {
      total,
      todayCourses,
      totalHours,
    };
  }, [schedule]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  

  return (
    <div className="px-10 py-6 space-y-5">
      <PageTitle title="Mon Emploi du Temps" />
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <CalendarDaysIcon className="h-6 w-6 text-primary" />
          Mon Emploi du Temps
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
      <p className="text-sm text-base-content/70 mb-4">
        Classe : <span className="font-semibold">{className}</span>
      </p>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="stat bg-base-100 rounded-xl border border-base-200">
          <div className="stat-title text-xs">Total cours</div>
          <div className="stat-value text-primary">
            {stats.total}
          </div>
        </div>

        <div className="stat bg-base-100 rounded-xl border border-base-200">
          <div className="stat-title text-xs">Aujourd’hui</div>
          <div className="stat-value text-secondary">
            {stats.todayCourses}
          </div>
        </div>

        <div className="stat bg-base-100 rounded-xl border border-base-200">
          <div className="stat-title text-xs">Heures totales</div>
          <div className="stat-value text-accent">
            {stats.totalHours}h
          </div>
        </div>
      </div>

      {/* Légende matières */}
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

      {view === "grid"
        ? <GridView schedule={schedule} activeDayIdx={todayIdx} />
        : <ListView schedule={schedule} activeDayIdx={todayIdx} />
      }


    </div>
  );
}

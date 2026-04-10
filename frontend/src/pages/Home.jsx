import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useStateContext } from '../contexts/ContextProvider';
import {
  AcademicCapIcon, UserGroupIcon, ChartBarIcon, CalendarDaysIcon,
  BanknotesIcon, DevicePhoneMobileIcon, CheckCircleIcon, ArrowRightIcon,
  SparklesIcon, ShieldCheckIcon, ClockIcon, PlayCircleIcon,
  BuildingLibraryIcon, UsersIcon, TrophyIcon, EnvelopeIcon,
  PhoneIcon, MapPinIcon, ChevronDownIcon,
  QuestionMarkCircleIcon,
  PlusIcon,
} from '@heroicons/react/24/outline';
import { StarIcon as StarSolid } from '@heroicons/react/24/solid';
import PageTitle from '../components/PageTitle';
import PricingSection from '../components/PricingSection';
import axiosClient from '../services/axios';

// ── useInView ─────────────────────────────────────────────────────────────────
function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true); },
      { threshold }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);
  return [ref, inView];
}

// ── AnimatedCounter ───────────────────────────────────────────────────────────
function AnimatedCounter({ target, suffix = '', duration = 2000 }) {
  const [count, setCount] = useState(0);
  const [ref, inView] = useInView();
  useEffect(() => {
    if (!inView) return;
    const numTarget = parseInt(String(target).replace(/\D/g, ''));
    const step = numTarget / (duration / 16);
    let current = 0;
    const timer = setInterval(() => {
      current += step;
      if (current >= numTarget) { setCount(numTarget); clearInterval(timer); }
      else setCount(Math.floor(current));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target, duration]);
  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

// ── Typing animation ──────────────────────────────────────────────────────────
function TypingText({ words, speed = 80, pause = 2000 }) {
  const [displayed, setDisplayed] = useState('');
  const [wordIdx, setWordIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = words[wordIdx];
    let timeout;
    if (!deleting && charIdx < word.length) {
      timeout = setTimeout(() => setCharIdx(i => i + 1), speed);
    } else if (!deleting && charIdx === word.length) {
      timeout = setTimeout(() => setDeleting(true), pause);
    } else if (deleting && charIdx > 0) {
      timeout = setTimeout(() => setCharIdx(i => i - 1), speed / 2);
    } else if (deleting && charIdx === 0) {
      setDeleting(false);
      setWordIdx(i => (i + 1) % words.length);
    }
    setDisplayed(word.slice(0, charIdx));
    return () => clearTimeout(timeout);
  }, [charIdx, deleting, wordIdx, words, speed, pause]);

  return (
    <span className="text-secondary">
      {displayed}
      <span className="animate-pulse">|</span>
    </span>
  );
}

// ── FloatingCard ─────────────────────────────────────────────────────────────
function FloatingCard({ children, delay = 0, className = '' }) {
  return (
    <div
      className={`animate-bounce ${className}`}
      style={{ animationDuration: '3s', animationDelay: `${delay}s` }}
    >
      {children}
    </div>
  );
}

// ── FeatureCard ───────────────────────────────────────────────────────────────
function FeatureCard({ icon, colorClass, title, description, badge, badgeClass, delay = 0 }) {
  const [ref, inView] = useInView(0.1);
  return (
    <div
      ref={ref}
      className={`group relative card bg-base-100 shadow-sm hover:shadow-xl border border-base-200
        hover:border-primary/20 transition-all duration-500 hover:-translate-y-1
        ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      style={{ transitionDelay: inView ? `${delay}ms` : '0ms' }}
    >
      <div className="card-body p-6 lg:p-8">
        {badge && (
          <span className={`absolute top-4 right-4 text-xs font-bold px-2.5 py-1 rounded-full ${badgeClass}`}>
            {badge}
          </span>
        )}
        <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${colorClass} mb-4 shadow-md group-hover:scale-110 transition-transform duration-300`}>
          {icon}
        </div>
        <h3 className="card-title text-lg font-bold text-base-content">{title}</h3>
        <p className="text-base-content/60 leading-relaxed text-sm">{description}</p>
      </div>
    </div>
  );
}

// ── TestimonialCard ───────────────────────────────────────────────────────────
function TestimonialCard({ quote, author, role, avatar, rating, delay = 0 }) {
  const [ref, inView] = useInView(0.1);
  return (
    <div
      ref={ref}
      className={`card bg-base-100 shadow-sm hover:shadow-xl border border-base-200
        transition-all duration-500 hover:-translate-y-1
        ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      style={{ transitionDelay: inView ? `${delay}ms` : '0ms' }}
    >
      <div className="card-body p-6 lg:p-8">
        <div className="flex gap-0.5 mb-4">
          {[...Array(rating)].map((_, i) => <StarSolid key={i} className="w-4 h-4 text-warning" />)}
        </div>
        <p className="text-base-content/75 leading-relaxed mb-6 italic">"{quote}"</p>
        <div className="flex items-center gap-3">
          <div className="avatar">
            <div className="w-11 rounded-full ring-2 ring-primary/20">
              <img src={avatar} alt={author} />
            </div>
          </div>
          <div>
            <p className="font-bold text-base-content text-sm">{author}</p>
            <p className="text-base-content/50 text-xs mt-0.5">{role}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── FAQ Item ──────────────────────────────────────────────────────────────────
function FaqItem({ question, answer, delay = 0 }) {
  const [open, setOpen] = useState(false);
  const [ref, inView] = useInView(0.1);
  return (
    <div
      ref={ref}
      className={`border border-base-200 rounded-2xl overflow-hidden transition-all duration-500
        ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
      style={{ transitionDelay: inView ? `${delay}ms` : '0ms' }}
    >
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-base-200/50 transition-colors"
      >
        <span className="font-semibold text-base-content">{question}</span>
        <ChevronDownIcon className={`h-5 w-5 text-base-content/40 shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-6 pb-4 text-base-content/60 text-sm leading-relaxed border-t border-base-200">
          <p className="pt-3">{answer}</p>
        </div>
      )}
    </div>
  );
}

// ── Pricing Card ──────────────────────────────────────────────────────────────
// function PricingCard({ plan, price, period, features, highlighted = false, delay = 0 }) {
//   const [ref, inView] = useInView(0.1);
//   return (
//     <div
//       ref={ref}
//       className={`card border transition-all duration-500 hover:-translate-y-1 hover:shadow-xl
//         ${highlighted
//           ? 'bg-primary text-primary-content border-primary shadow-lg shadow-primary/25 scale-105'
//           : 'bg-base-100 border-base-200 shadow-sm'
//         }
//         ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
//       style={{ transitionDelay: inView ? `${delay}ms` : '0ms' }}
//     >
//       <div className="card-body p-6 lg:p-8">
//         {highlighted && (
//           <span className="badge badge-secondary badge-sm font-bold mb-2 self-start">
//             Populaire
//           </span>
//         )}
//         <h3 className={`text-xl font-extrabold ${highlighted ? 'text-primary-content' : 'text-base-content'}`}>
//           {plan}
//         </h3>
//         <div className="my-4">
//           <span className={`text-4xl font-extrabold ${highlighted ? 'text-primary-content' : 'text-base-content'}`}>
//             {price}
//           </span>
//           {period && (
//             <span className={`text-sm ml-1 ${highlighted ? 'text-primary-content/70' : 'text-base-content/50'}`}>
//               /{period}
//             </span>
//           )}
//         </div>
//         <ul className="space-y-2 mb-6">
//           {features.map((f, i) => (
//             <li key={i} className={`flex items-center gap-2 text-sm
//               ${highlighted ? 'text-primary-content/90' : 'text-base-content/70'}`}>
//               <CheckCircleIcon className={`h-4 w-4 shrink-0 ${highlighted ? 'text-secondary' : 'text-success'}`} />
//               {f}
//             </li>
//           ))}
//         </ul>
//         <Link
//           to="/register"
//           className={`btn w-full rounded-xl ${highlighted ? 'btn-secondary' : 'btn-outline btn-primary'}`}
//         >
//           Commencer
//         </Link>
//       </div>
//     </div>
//   );
// }


function FaqSkeletonItem() {
  return (
    <div className="collapse collapse-arrow bg-base-200/50 rounded-box">
      <div className="collapse-title text-lg font-medium flex items-center justify-between">
        <div className="h-5 bg-base-300 rounded w-3/4 animate-pulse"></div>
        <div className="h-5 w-5 bg-base-300 rounded-full animate-pulse"></div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// HOME PAGE
// ══════════════════════════════════════════════════════════════════════════════
export default function Home() {
  const { currentUser } = useStateContext();
  const [scrolled, setScrolled] = useState(false);
  // const [faqs, setFaqs] = useState([]);
  // const [loadingFaqs, setLoadingFaqs] = useState(true);

  // useEffect(() => {
  //   const fetchFaqs = async () => {
      
  //     try {
  //       const res = await axiosClient.get('/faqs');
  //       setFaqs(res.data);
  //     } catch (error) {
  //       console.error('Erreur chargement FAQ:', error);
  //       // Raha tsy mandeha dia mampiasa données statiques (fallback)
  //       setFaqs([
  //         { question: "Comment commencer avec SchoolPro ?", answer: "Inscrivez-vous gratuitement, créez votre établissement, ajoutez vos classes et élèves. En moins de 15 minutes, votre école est configurée." },
  //         { question: "Puis-je importer mes données existantes ?", answer: "Oui, SchoolPro supporte l'import CSV pour les élèves, enseignants et classes. Notre équipe peut vous accompagner pour la migration." },
  //         // ... sns
  //       ]);
  //     } finally {
  //       setLoadingFaqs(false);
  //     }
  //   };
  //   fetchFaqs();
  // }, []);


  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen antialiased bg-base-100 text-base-content">
      <PageTitle title="Gérez votre école intelligemment" />



      {/* ══ HERO ═══════════════════════════════════════════════════════════ */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/50 via-primary/50 to-secondary/50" />
        <div className="absolute top-1/4 -left-40 w-96 h-96 bg-primary-content/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 -right-40 w-96 h-96 bg-secondary-content/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }} />

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.3'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }}
        />

        <div className="relative z-10 container mx-auto px-4 lg:px-8 py-32 text-center">
          <div className="inline-flex items-center gap-2 bg-primary-content/10 border border-primary-content/20 text-base-content rounded-full px-4 py-1.5 text-sm font-medium mb-8 backdrop-blur-sm animate-fade-in">
            <SparklesIcon className="w-4 h-4" />
            Plateforme #1 en gestion scolaire à Madagascar
          </div>

          {/* ✅ Typing animation */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-primary-content mb-6 leading-[1.1] tracking-tight">
            Gérez{' '}
            <TypingText words={['vos élèves', 'vos classes', 'vos paiements', 'vos notes', 'votre école']} />
            <br />
            <span className="relative inline-block">
              <span className="relative z-10 px-3">intelligemment</span>
              <svg className="absolute -bottom-4 left-0 w-full" viewBox="0 0 300 12" fill="none" preserveAspectRatio="none">
                <path d="M0 8 Q75 0 150 6 Q225 12 300 4" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.4" />
              </svg>
            </span>
          </h1>

          <p className="text-lg md:text-xl text-base-content mb-12 max-w-3xl mx-auto leading-relaxed">
            Une plateforme tout-en-un pour gérer les élèves, enseignants, classes et notes.
            Simplifiez votre administration et améliorez les résultats scolaires.
          </p>

          {currentUser ? (
            <Link to="/dashboard" className="btn btn-secondary btn-lg rounded-2xl gap-2 shadow-2xl hover:scale-105 transition-transform duration-300">
              Accéder au tableau de bord <ArrowRightIcon className="w-5 h-5" />
            </Link>
          ) : (
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link to="/register" className="btn btn-secondary btn-lg rounded-2xl gap-2 shadow-2xl hover:scale-105 hover:-translate-y-0.5 transition-all duration-300">
                <SparklesIcon className="w-5 h-5" /> Commencer gratuitement
              </Link>
              <a href="#fonctionnalites" className="inline-flex items-center gap-2 text-primary-content/80 hover:text-primary-content font-medium text-lg transition-all duration-200 group hover:gap-3">
                <PlayCircleIcon className="w-8 h-8 text-secondary-content group-hover:opacity-80 transition-opacity" />
                En savoir plus
              </a>
            </div>
          )}

          {/* Trust badges */}
          <div className="flex flex-wrap justify-center items-center gap-x-8 gap-y-3 mt-12 text-sm">
            {[
              { icon: <ShieldCheckIcon className="w-4 h-4 text-secondary" />, label: 'Sécurité garantie' },
              { icon: <ClockIcon className="w-4 h-4 text-secondary" />, label: 'Support 24/7' },
              { icon: <CheckCircleIcon className="w-4 h-4 text-secondary" />, label: 'Essai gratuit 30j' },
            ].map(({ icon, label }) => (
              <div key={label} className="flex items-center text-base-content gap-1.5">
                {icon}<span>{label}</span>
              </div>
            ))}
          </div>

          {/* ✅ Floating cards — live stats */}
          <div className="hidden lg:flex justify-center gap-4 mt-16">
            <FloatingCard delay={0} className="bg-base-100/90 backdrop-blur-sm rounded-2xl px-4 py-3 shadow-lg border border-base-200 flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-success/15 flex items-center justify-center">
                <CheckCircleIcon className="h-4 w-4 text-success" />
              </div>
              <div className="text-left">
                <p className="text-xs text-base-content/40">Paiements ce mois</p>
                <p className="font-extrabold text-sm text-base-content">+128 reçus</p>
              </div>
            </FloatingCard>
            <FloatingCard delay={0.5} className="bg-base-100/90 backdrop-blur-sm rounded-2xl px-4 py-3 shadow-lg border border-base-200 flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center">
                <UsersIcon className="h-4 w-4 text-primary" />
              </div>
              <div className="text-left">
                <p className="text-xs text-base-content/40">Élèves actifs</p>
                <p className="font-extrabold text-sm text-base-content">1 245 élèves</p>
              </div>
            </FloatingCard>
            <FloatingCard delay={1} className="bg-base-100/90 backdrop-blur-sm rounded-2xl px-4 py-3 shadow-lg border border-base-200 flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-warning/15 flex items-center justify-center">
                <TrophyIcon className="h-4 w-4 text-warning" />
              </div>
              <div className="text-left">
                <p className="text-xs text-base-content/40">Moyenne générale</p>
                <p className="font-extrabold text-sm text-base-content">14.8 / 20</p>
              </div>
            </FloatingCard>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-xs animate-bounce">
          <span className="text-base-content">Défiler</span>
          <div className="w-5 h-8 rounded-full border-2 border-base-content flex justify-center pt-1.5">
            <div className="w-0.5 h-2 bg-secondary rounded-full animate-pulse" />
          </div>
        </div>
      </section>

      {/* ══ STATS ══════════════════════════════════════════════════════════ */}
      <section className="bg-primary py-12 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {[
              { icon: <BuildingLibraryIcon className="w-7 h-7" />, number: '500', suffix: '+', label: 'Écoles partenaires' },
              { icon: <UsersIcon className="w-7 h-7" />, number: '15000', suffix: '+', label: 'Élèves gérés' },
              { icon: <AcademicCapIcon className="w-7 h-7" />, number: '1200', suffix: '+', label: 'Enseignants actifs' },
              { icon: <TrophyIcon className="w-7 h-7" />, number: '98', suffix: '%', label: 'Taux de satisfaction' },
            ].map(({ icon, number, suffix, label }) => (
              <div key={label} className="text-center text-primary-content group">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-primary-content/15 rounded-2xl mb-3 group-hover:bg-primary-content/25 transition-colors duration-300">
                  {icon}
                </div>
                <div className="text-3xl lg:text-4xl font-extrabold tracking-tight">
                  <AnimatedCounter target={number} suffix={suffix} />
                </div>
                <div className="text-primary-content/70 text-sm mt-1 font-medium">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ FEATURES ═══════════════════════════════════════════════════════ */}
      <section id="fonctionnalites" className="py-20 lg:py-32 bg-base-100">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block bg-primary/10 text-primary text-sm font-semibold rounded-full px-4 py-1.5 mb-4 tracking-wide uppercase">
              Fonctionnalités
            </span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-base-content mb-4 leading-tight">
              Tout ce qu'il vous faut pour{' '}
              <br className="hidden md:block" />
              <span className="text-primary">gérer votre école</span>
            </h2>
            <p className="text-lg text-base-content/60 leading-relaxed">
              Une suite complète d'outils conçue pour simplifier votre quotidien administratif.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {[
              { icon: <ChartBarIcon className="w-6 h-6" />, colorClass: 'bg-primary text-primary-content', title: 'Tableau de bord intuitif', description: "Visualisez en un coup d'œil les effectifs, moyennes et absences avec des graphiques clairs.", badge: 'Populaire', badgeClass: 'bg-primary/10 text-primary', delay: 0 },
              { icon: <UserGroupIcon className="w-6 h-6" />, colorClass: 'bg-secondary text-secondary-content', title: 'Gestion des personnes', description: 'Gérez les profils des élèves, enseignants et parents avec toutes leurs informations.', delay: 100 },
              { icon: <CalendarDaysIcon className="w-6 h-6" />, colorClass: 'bg-accent text-accent-content', title: 'Emplois du temps', description: 'Créez et modifiez les emplois du temps des classes et enseignants en quelques clics.', delay: 200 },
              { icon: <AcademicCapIcon className="w-6 h-6" />, colorClass: 'bg-warning text-warning-content', title: 'Suivi des notes', description: 'Saisissez les notes, calculez les moyennes et générez des bulletins professionnels.', badge: 'Nouveau', badgeClass: 'bg-success/15 text-success', delay: 300 },
              { icon: <BanknotesIcon className="w-6 h-6" />, colorClass: 'bg-success text-success-content', title: 'Gestion financière', description: 'Suivez les paiements, gérez les frais de scolarité et générez des reçus automatiquement.', delay: 400 },
              { icon: <DevicePhoneMobileIcon className="w-6 h-6" />, colorClass: 'bg-error text-error-content', title: 'Accès mobile', description: "Application responsive pour accéder à toutes les fonctionnalités depuis n'importe quel appareil.", delay: 500 },
            ].map(props => <FeatureCard key={props.title} {...props} />)}
          </div>
        </div>
      </section>

      {/* ══ HOW IT WORKS ═══════════════════════════════════════════════════ */}
      <section id="comment" className="py-20 lg:py-32 bg-base-200">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-block bg-secondary/15 text-secondary text-sm font-semibold rounded-full px-4 py-1.5 mb-4 tracking-wide uppercase">
              Comment ça marche
            </span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-base-content mb-4">
              Opérationnel en <span className="text-primary">3 étapes</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 max-w-5xl mx-auto relative">
            <div className="hidden md:block absolute h-0.5 bg-gradient-to-r from-primary to-secondary left-[calc(16.67%+2.5rem)] right-[calc(16.67%+2.5rem)]" style={{ top: '2.5rem' }} />
            {[
              { step: '01', title: 'Créez votre compte', description: 'Inscrivez-vous en quelques secondes. Pas de carte bancaire requise.' },
              { step: '02', title: 'Configurez votre école', description: 'Ajoutez vos classes, enseignants et élèves grâce à notre assistant.' },
              { step: '03', title: 'Gérez et analysez', description: 'Profitez de tous les outils pour gérer votre établissement.' },
            ].map(({ step, title, description }) => (
              <div key={step} className="text-center group">
                <div className="w-20 h-20 rounded-2xl bg-primary text-primary-content flex items-center justify-center text-2xl font-extrabold mx-auto mb-6 shadow-lg shadow-primary/30 group-hover:scale-110 transition-all duration-300 relative z-10">
                  {step}
                </div>
                <h3 className="text-xl font-bold text-base-content mb-3">{title}</h3>
                <p className="text-base-content/60 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ PRICING ════════════════════════════════════════════════════════ */}
      {/* <section id="tarifs" className="py-20 lg:py-32 bg-base-100">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-block bg-success/15 text-success text-sm font-semibold rounded-full px-4 py-1.5 mb-4 tracking-wide uppercase">
              Tarifs
            </span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-base-content mb-4">
              Un prix <span className="text-primary">transparent</span>
            </h2>
            <p className="text-lg text-base-content/60">Sans surprise, sans engagement.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto items-start">
            <PricingCard
              plan="Starter" price="Gratuit" period={null}
              features={['Jusqu\'à 50 élèves', '1 classe', 'Gestion des notes', 'Support email']}
              delay={0}
            />
            <PricingCard
              plan="Établissement" price="49 000 Ar" period="mois"
              features={['Élèves illimités', 'Classes illimitées', 'Finance & paiements', 'Bulletins PDF', 'Support prioritaire', 'Export CSV']}
              highlighted delay={100}
            />
            <PricingCard
              plan="Réseau" price="Sur devis" period={null}
              features={['Multi-établissements', 'API dédiée', 'Formation incluse', 'SLA garanti', 'Support dédié']}
              delay={200}
            />
          </div>
        </div>
      </section> */}
      <PricingSection />

      {/* ══ TESTIMONIALS ═══════════════════════════════════════════════════ */}
      <section id="temoignages" className="py-20 lg:py-32 bg-base-200">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-block bg-warning/15 text-warning text-sm font-semibold rounded-full px-4 py-1.5 mb-4 tracking-wide uppercase">
              Témoignages
            </span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-base-content mb-4">
              Ils nous <span className="text-primary">font confiance</span>
            </h2>
            <div className="flex justify-center items-center gap-0.5 mt-3">
              {[...Array(5)].map((_, i) => <StarSolid key={i} className="w-5 h-5 text-warning" />)}
              <span className="ml-2 text-base-content font-semibold">4.9/5</span>
              <span className="text-base-content/40 ml-1">· 500+ avis</span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {[
              { quote: "SchoolPro a complètement transformé notre gestion administrative. Ce qui prenait des heures se fait maintenant en quelques minutes.", author: 'Marie Dupont', role: "Directrice d'école primaire", avatar: 'https://i.pravatar.cc/150?img=1', rating: 5, delay: 0 },
              { quote: "Le suivi des notes et la génération automatique des bulletins nous ont fait gagner énormément de temps. L'interface est vraiment intuitive.", author: 'Jean Martin', role: 'Professeur de mathématiques', avatar: 'https://i.pravatar.cc/150?img=2', rating: 5, delay: 100 },
              { quote: "En tant que parent, j'adore pouvoir consulter les notes et les absences de mon enfant en temps réel.", author: 'Sophie Lambert', role: "Parent d'élève", avatar: 'https://i.pravatar.cc/150?img=3', rating: 5, delay: 200 },
            ].map(t => <TestimonialCard key={t.author} {...t} />)}
          </div>
        </div>
      </section>

      {/* ══ FAQ ════════════════════════════════════════════════════════════ */}
      {/* <section id="faq" className="py-20 lg:py-32 bg-base-100">
        <div className="container mx-auto px-10 lg:px-8 max-w-3xl">
          <div className="text-center mb-16">
            <span className="inline-block bg-info/15 text-info text-sm font-semibold rounded-full px-4 py-1.5 mb-4 tracking-wide uppercase">
              FAQ
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-base-content mb-4">
              Questions <span className="text-primary">fréquentes</span>
            </h2>
          </div>

          {loadingFaqs ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((n) => (
                <FaqSkeletonItem key={n} />
              ))}
            </div>
          ) : faqs.length === 0 ? (
            <div className="text-center py-12 bg-base-200/30 rounded-xl">
              <QuestionMarkCircleIcon className="h-12 w-12 mx-auto text-base-content/30" />
              <p className="mt-3 text-base-content/60">
                Aucune question fréquente pour le moment.
              </p>
              {currentUser?.role === 'admin' && (
                <Link to="/admin/faqs" className="btn btn-primary btn-sm mt-4 gap-2">
                  <PlusIcon className="h-4 w-4" />
                  Ajouter une FAQ
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {faqs.map((faq, idx) => (
                <FaqItem
                  key={faq.id || idx}
                  question={faq.question}
                  answer={faq.answer}
                  delay={(idx % 6) * 100}
                />
              ))}
            </div>
          )}
        </div>
      </section> */}

      {/* ══ CTA ════════════════════════════════════════════════════════════ */}
      <section className="py-20 lg:py-32 relative overflow-hidden bg-primary/50">
        <div className="absolute top-0 -left-20 w-80 h-80 bg-secondary/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 -right-20 w-80 h-80 bg-secondary/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 container mx-auto px-4 lg:px-8 text-center">
          <div className="max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-2 bg-primary-content/10 border border-primary-content/20 text-base-content rounded-full px-4 py-1.5 text-sm font-medium mb-8">
              <SparklesIcon className="w-4 h-4" /> Essai gratuit 30 jours — Aucune carte requise
            </span>
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-primary-content mb-6 leading-tight">
              Prêt à moderniser votre gestion scolaire ?
            </h2>
            <p className="text-xl text-base-content mb-10 leading-relaxed">
              Rejoignez plus de 500 écoles qui utilisent SchoolPro.
            </p>
            {!currentUser && (
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/register" className="btn btn-secondary btn-lg rounded-2xl gap-2 shadow-2xl hover:scale-105 transition-all duration-300">
                  <SparklesIcon className="w-5 h-5" /> Commencer maintenant
                </Link>
                <Link to="/contact" className="btn btn-lg rounded-2xl bg-primary-content/10 hover:bg-primary-content/20 text-primary-content border border-primary-content/20 transition-all duration-300">
                  Nous contacter
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ══ FOOTER ═════════════════════════════════════════════════════════ */}

    </div>
  );
}
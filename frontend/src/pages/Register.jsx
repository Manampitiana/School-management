import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axiosClient from "../services/axios";
import { useStateContext } from "../contexts/ContextProvider";
import toast from "react-hot-toast";
import {
  BookOpenIcon, UserIcon, EnvelopeIcon, LockClosedIcon,
  PhoneIcon, MapPinIcon, EyeIcon, EyeSlashIcon,
  ShieldCheckIcon, ExclamationCircleIcon, BuildingLibraryIcon,
  SparklesIcon, CheckCircleIcon,
} from "@heroicons/react/24/outline";

export default function Register() {
  const navigate = useNavigate();
  const { setCurrentUser, setUserToken } = useStateContext();

  const location = useLocation();
  const planSlug = new URLSearchParams(location.search).get('plan') ?? 'starter';

  // Label plan afiseho amin'ny user
  const planLabels = {
    starter: { label: 'Starter — Gratuit', color: 'text-success', bg: 'bg-success/10 border-success/20' },
    etablissement: { label: 'Établissement — 30j gratuit', color: 'text-primary', bg: 'bg-primary/10 border-primary/20' },
    reseau: { label: 'Réseau — Sur devis', color: 'text-info', bg: 'bg-info/10 border-info/20' },
  };
  const planInfo = planLabels[planSlug] ?? planLabels.starter;

  const [formData, setFormData] = useState({
    name: "",
    school_name: "",   // ← VAOVAO
    email: "",
    password: "",
    password_confirmation: "",
    phone: "",
    address: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
  };

  // Password strength
  const getStrength = (pwd) => {
    if (!pwd) return null;
    let s = 0;
    if (pwd.length >= 8) s++;
    if (/[A-Z]/.test(pwd)) s++;
    if (/[0-9]/.test(pwd)) s++;
    if (/[^A-Za-z0-9]/.test(pwd)) s++;
    if (s <= 1) return { label: 'Faible', color: 'bg-error', text: 'text-error', w: 'w-1/4' };
    if (s === 2) return { label: 'Moyen', color: 'bg-warning', text: 'text-warning', w: 'w-2/4' };
    if (s === 3) return { label: 'Bon', color: 'bg-info', text: 'text-info', w: 'w-3/4' };
    return { label: 'Fort', color: 'bg-success', text: 'text-success', w: 'w-full' };
  };
  const strength = getStrength(formData.password);

  // const handleSubmit = async (e) => {
  //   e.preventDefault();

  //   // Validation client
  //   const errs = {};
  //   if (!formData.name.trim())        errs.name        = ["Le nom est requis"];
  //   if (!formData.school_name.trim()) errs.school_name = ["Le nom de l'école est requis"];
  //   if (!formData.email.trim())       errs.email       = ["L'email est requis"];
  //   if (formData.password.length < 8) errs.password    = ["Minimum 8 caractères"];
  //   if (formData.password !== formData.password_confirmation)
  //     errs.password_confirmation = ["Les mots de passe ne correspondent pas"];

  //   if (Object.keys(errs).length > 0) { setErrors(errs); return; }

  //   setLoading(true);
  //   setErrors({});

  //   try {
  //     const { data } = await axiosClient.post("/register", {
  //       name:                  formData.name,
  //       school_name:           formData.school_name,
  //       email:                 formData.email,
  //       password:              formData.password,
  //       password_confirmation: formData.password_confirmation,
  //       phone:                 formData.phone   || null,
  //       address:               formData.address || null,
  //       plan:                  planSlug,
  //     });

  //     setCurrentUser(data.user);
  //     setUserToken(data.token);
  //     toast.success(data.message ?? "Compte créé avec succès !");
  //     navigate("/admin");
  //   } catch (error) {
  //     if (error.response?.data?.errors) {
  //       setErrors(error.response.data.errors);
  //     } else {
  //       toast.error("Une erreur est survenue. Veuillez réessayer.");
  //     }
  //   } finally {
  //     setLoading(false);
  //   }
  // };


  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation client
    const errs = {};
    if (!formData.name.trim()) errs.name = ["Le nom est requis"];
    if (!formData.school_name.trim()) errs.school_name = ["Le nom de l'école est requis"];
    if (!formData.email.trim()) errs.email = ["L'email est requis"];
    if (formData.password.length < 8) errs.password = ["Minimum 8 caractères"];
    if (formData.password !== formData.password_confirmation)
      errs.password_confirmation = ["Les mots de passe ne correspondent pas"];

    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    setErrors({});

    try {
      const { data } = await axiosClient.post("/register", {
        name: formData.name,
        school_name: formData.school_name,
        email: formData.email,
        password: formData.password,
        password_confirmation: formData.password_confirmation,
        phone: formData.phone || null,
        address: formData.address || null,
        plan: planSlug,
      });

      toast.success(data.message ?? "Compte créé ! Vérifiez votre email.");

      // ← Tsy mamerina token intsony — redirect verify
      navigate("/verify-email", {
        state: {
          user_id: data.user_id,
          email: data.email,
        }
      });

    } catch (error) {
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        toast.error("Une erreur est survenue. Veuillez réessayer.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-base-200 flex">

      {/* ── Panneau gauche ─────────────────────────────────────────────── */}
      <div className="hidden lg:flex lg:w-5/12 bg-gradient-to-br from-primary via-primary/90 to-secondary relative overflow-hidden flex-col justify-between p-12">
        <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-white/5" />
        <div className="absolute top-40 -right-16 w-56 h-56 rounded-full bg-white/5" />
        <div className="absolute -bottom-16 left-20 w-80 h-80 rounded-full bg-white/5" />

        {/* Logo */}
        <Link to="/" className="relative flex items-center gap-3">
          <div className="p-2.5 bg-white/20 rounded-2xl backdrop-blur-sm">
            <BookOpenIcon className="h-7 w-7 text-white" />
          </div>
          <div>
            <p className="text-white font-extrabold text-xl leading-none">SchoolPro</p>
            <p className="text-white/60 text-xs leading-none mt-0.5">Système de gestion scolaire</p>
          </div>
        </Link>

        {/* Contenu */}
        <div className="relative space-y-6">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-full px-4 py-2">
            <ShieldCheckIcon className="h-4 w-4 text-white" />
            <span className="text-white/90 text-sm font-medium">Accès Administrateur</span>
          </div>
          <h2 className="text-4xl font-extrabold text-white leading-tight">
            Créez votre<br />école en ligne
          </h2>
          <p className="text-white/70 text-base leading-relaxed">
            Configurez votre établissement et gérez élèves, enseignants et classes depuis un seul endroit.
          </p>

          {/* Plan choisi */}
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
            <p className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-2">Plan sélectionné</p>
            <div className="flex items-center gap-2">
              <SparklesIcon className="h-5 w-5 text-secondary" />
              <span className="text-white font-extrabold capitalize">{planSlug}</span>
            </div>
            {planSlug !== 'starter' && planSlug !== 'reseau' && (
              <p className="text-white/60 text-xs mt-1">✓ 30 jours d'essai gratuit inclus</p>
            )}
          </div>

          <div className="space-y-3 pt-2">
            {[
              "Gestion complète des élèves",
              "Administration des enseignants",
              "Suivi financier et paiements",
              "Bulletins PDF professionnels",
            ].map(item => (
              <div key={item} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-white/80 text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <p className="text-white/40 text-xs">© 2026 SchoolPro. Tous droits réservés.</p>
        </div>
      </div>

      {/* ── Panneau droit (formulaire) ─────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 overflow-y-auto">
        <div className="w-full max-w-md space-y-5">

          {/* Header mobile */}
          <Link to="/" className="lg:hidden flex items-center gap-2">
            <div className="p-2 bg-primary rounded-xl">
              <BookOpenIcon className="h-5 w-5 text-primary-content" />
            </div>
            <span className="font-extrabold text-lg">SchoolPro</span>
          </Link>

          {/* Titre + plan badge */}
          <div>
            <div className={`inline-flex items-center gap-2 border rounded-full px-3 py-1.5 mb-3 ${planInfo.bg}`}>
              <SparklesIcon className={`h-4 w-4 ${planInfo.color}`} />
              <span className={`text-xs font-semibold ${planInfo.color}`}>{planInfo.label}</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">Créer un compte</h1>
            <p className="text-base-content/50 text-sm mt-1">
              Configurez votre école en quelques minutes.
            </p>
          </div>

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Nom complet */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold">Nom complet <span className="text-error">*</span></span>
              </label>
              <label className={`input input-bordered flex items-center gap-2 focus-within:input-primary ${errors.name ? 'input-error' : ''}`}>
                <UserIcon className="h-4 w-4 opacity-40 shrink-0" />
                <input type="text" name="name" className="grow" placeholder="Jean Dupont"
                  value={formData.name} onChange={handleChange} autoComplete="name" />
              </label>
              {errors.name && <p className="text-error text-xs mt-1 flex items-center gap-1">
                <ExclamationCircleIcon className="h-3 w-3" />{errors.name[0]}</p>}
            </div>

            {/* Nom de l'école — VAOVAO ────────────────────────────────── */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold">Nom de l'école <span className="text-error">*</span></span>
              </label>
              <label className={`input input-bordered flex items-center gap-2 focus-within:input-primary ${errors.school_name ? 'input-error' : ''}`}>
                <BuildingLibraryIcon className="h-4 w-4 opacity-40 shrink-0" />
                <input type="text" name="school_name" className="grow"
                  placeholder="Lycée Saint-Michel, École Primaire..."
                  value={formData.school_name} onChange={handleChange} />
              </label>
              {errors.school_name && <p className="text-error text-xs mt-1 flex items-center gap-1">
                <ExclamationCircleIcon className="h-3 w-3" />{errors.school_name[0]}</p>}
            </div>

            {/* Email */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold">Adresse email <span className="text-error">*</span></span>
              </label>
              <label className={`input input-bordered flex items-center gap-2 focus-within:input-primary ${errors.email ? 'input-error' : ''}`}>
                <EnvelopeIcon className="h-4 w-4 opacity-40 shrink-0" />
                <input type="email" name="email" className="grow" placeholder="admin@ecole.fr"
                  value={formData.email} onChange={handleChange} autoComplete="email" />
              </label>
              {errors.email && <p className="text-error text-xs mt-1 flex items-center gap-1">
                <ExclamationCircleIcon className="h-3 w-3" />{errors.email[0]}</p>}
            </div>

            {/* Mot de passe */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold">Mot de passe <span className="text-error">*</span></span>
              </label>
              <label className={`input input-bordered flex items-center gap-2 focus-within:input-primary ${errors.password ? 'input-error' : ''}`}>
                <LockClosedIcon className="h-4 w-4 opacity-40 shrink-0" />
                <input type={showPwd ? 'text' : 'password'} name="password" className="grow"
                  placeholder="Minimum 8 caractères"
                  value={formData.password} onChange={handleChange} autoComplete="new-password" />
                <button type="button" onClick={() => setShowPwd(v => !v)}
                  className="opacity-40 hover:opacity-100 transition-opacity">
                  {showPwd ? <EyeSlashIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                </button>
              </label>
              {formData.password && strength && (
                <div className="mt-2 space-y-1">
                  <div className="h-1.5 bg-base-200 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-300 ${strength.color} ${strength.w}`} />
                  </div>
                  <p className="text-xs text-base-content/50">
                    Force : <span className={`font-semibold ${strength.text}`}>{strength.label}</span>
                  </p>
                </div>
              )}
              {errors.password && <p className="text-error text-xs mt-1 flex items-center gap-1">
                <ExclamationCircleIcon className="h-3 w-3" />{errors.password[0]}</p>}
            </div>

            {/* Confirmation */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold">Confirmer le mot de passe <span className="text-error">*</span></span>
              </label>
              <label className={`input input-bordered flex items-center gap-2 focus-within:input-primary ${errors.password_confirmation ? 'input-error' : ''}`}>
                <LockClosedIcon className="h-4 w-4 opacity-40 shrink-0" />
                <input type={showConfirm ? 'text' : 'password'} name="password_confirmation" className="grow"
                  placeholder="Répétez le mot de passe"
                  value={formData.password_confirmation} onChange={handleChange} autoComplete="new-password" />
                <button type="button" onClick={() => setShowConfirm(v => !v)}
                  className="opacity-40 hover:opacity-100 transition-opacity">
                  {showConfirm ? <EyeSlashIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                </button>
              </label>
              {formData.password_confirmation && (
                formData.password === formData.password_confirmation
                  ? <p className="text-success text-xs mt-1 flex items-center gap-1">
                    <CheckCircleIcon className="h-3 w-3" /> Les mots de passe correspondent
                  </p>
                  : <p className="text-error text-xs mt-1 flex items-center gap-1">
                    <ExclamationCircleIcon className="h-3 w-3" />
                    {errors.password_confirmation?.[0] ?? "Les mots de passe ne correspondent pas"}
                  </p>
              )}
            </div>

            {/* Optionnel */}
            <div className="divider text-xs text-base-content/30">Informations optionnelles</div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text font-semibold text-sm">Téléphone</span>
                </label>
                <label className="input input-bordered input-sm flex items-center gap-2 focus-within:input-primary">
                  <PhoneIcon className="h-3.5 w-3.5 opacity-40 shrink-0" />
                  <input type="text" name="phone" className="grow" placeholder="03x xx xxx xx"
                    value={formData.phone} onChange={handleChange} />
                </label>
              </div>
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text font-semibold text-sm">Adresse</span>
                </label>
                <label className="input input-bordered input-sm flex items-center gap-2 focus-within:input-primary">
                  <MapPinIcon className="h-3.5 w-3.5 opacity-40 shrink-0" />
                  <input type="text" name="address" className="grow" placeholder="Antananarivo..."
                    value={formData.address} onChange={handleChange} />
                </label>
              </div>
            </div>

            {/* Info box */}
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 flex gap-2">
              <ShieldCheckIcon className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <p className="text-xs text-base-content/60 leading-relaxed">
                Ce compte sera créé avec le rôle <strong className="text-primary">Administrateur</strong>.
                Vous aurez accès à toutes les fonctionnalités de gestion de votre école.
              </p>
            </div>

            {/* Submit */}
            <button type="submit"
              className={`btn btn-primary w-full ${loading ? 'loading' : ''}`}
              disabled={loading}>
              {!loading && <ShieldCheckIcon className="h-4 w-4" />}
              {loading ? 'Création en cours...' : 'Créer mon école'}
            </button>

            <p className="text-center text-sm text-base-content/50">
              Vous avez déjà un compte ?{" "}
              <Link to="/login" className="text-primary font-semibold hover:underline">Se connecter</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStateContext } from '../contexts/ContextProvider';
import toast from 'react-hot-toast';
import axiosClient from '../services/axios';
import {
  BookOpenIcon,
  EnvelopeIcon,
  LockClosedIcon,
  EyeIcon,
  EyeSlashIcon,
  ExclamationCircleIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';

export default function Login() {
  const navigate = useNavigate();
  const { currentUser, setCurrentUser, setUserToken } = useStateContext();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [adminExists, setAdminExists] = useState(true); // default: true (afeno)


  // Jereo raha efa misy admin
  useEffect(() => {
    axiosClient.get('/check-admin')
      .then(({ data }) => {
        setAdminExists(data.exists);
      })
      .catch(() => {
        setAdminExists(true); // raha error, afeno ny link
      });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name] || errors.general) {
      setErrors((prev) => ({ ...prev, [name]: null, general: null }));
    }
  };



  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   setLoading(true);
  //   setErrors({});

  //   try {
  //     const { data } = await axiosClient.post('/login', formData);
  //     const { user, token } = data;

  //     setCurrentUser(user);
  //     setUserToken(token);
  //     setFormData({ email: '', password: '' });

  //     toast.success(`Bienvenue, ${user.name} !`);

  //     // ✅ Redirect arakaraka ny role — AMPIO superadmin
  //     const dashboards = {
  //       superadmin: '/superadmin',
  //       admin: '/admin',
  //       teacher: '/my-student-absances',
  //       student: '/my-grades',
  //       parent: '/',
  //     };
  //     navigate(dashboards[user.role] ?? '/');

  //   } catch (error) {
  //     const status = error.response?.status;
  //     const responseData = error.response?.data;

  //     if (status === 401) {
  //       setErrors({ general: responseData?.error || 'Email ou mot de passe incorrect.' });
  //     } else if (status === 422 && responseData?.errors) {
  //       setErrors(responseData.errors);
  //     } else {
  //       setErrors({ general: 'Une erreur est survenue. Veuillez réessayer.' });
  //       toast.error('Erreur de connexion');
  //     }
  //   } finally {
  //     setLoading(false);
  //   }
  // };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      const { data } = await axiosClient.post('/login', formData);
      const { user, token } = data;

      setCurrentUser(user);
      setUserToken(token);
      setFormData({ email: '', password: '' });

      toast.success(`Bienvenue, ${user.name} !`);

      const dashboards = {
        superadmin: '/superadmin',
        admin: '/admin',
        teacher: '/my-student-absances',
        student: '/my-grades',
        parent: '/',
      };
      navigate(dashboards[user.role] ?? '/');

    } catch (error) {
      const status = error.response?.status;
      const responseData = error.response?.data;

      // ← Email tsy mbola verified
      if (status === 403 && responseData?.needs_verify) {
        toast.error('Email non vérifié. Un nouveau code a été envoyé !');
        navigate('/verify-email', {
          state: {
            user_id: responseData.user_id,
            email: responseData.email,
          }
        });
        return;
      }

      if (status === 401) {
        setErrors({ general: responseData?.error || 'Email ou mot de passe incorrect.' });
      } else if (status === 422 && responseData?.errors) {
        setErrors(responseData.errors);
      } else {
        setErrors({ general: 'Une erreur est survenue. Veuillez réessayer.' });
        toast.error('Erreur de connexion');
      }
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-base-200 flex">

      {/* ── Panneau gauche décoratif ── */}
      <div className="hidden lg:flex lg:w-5/12 bg-gradient-to-br from-primary via-primary/90 to-secondary relative overflow-hidden flex-col justify-between p-12">
        {/* Cercles décoratifs */}
        <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-white/5" />
        <div className="absolute top-40 -right-16 w-56 h-56 rounded-full bg-white/5" />
        <div className="absolute -bottom-16 left-20 w-80 h-80 rounded-full bg-white/5" />

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="p-2.5 bg-white/20 rounded-2xl backdrop-blur-sm">
            <BookOpenIcon className="h-7 w-7 text-white" />
          </div>
          <Link to="/">
            <p className="text-white font-extrabold text-xl leading-none">SchoolPro</p>
            <p className="text-white/60 text-xs leading-none mt-0.5">Système de gestion scolaire</p>
          </Link>
        </div>

        {/* Contenu central */}
        <div className="relative space-y-5">
          <h2 className="text-4xl font-extrabold text-white leading-tight">
            Bon retour<br />parmi nous 👋
          </h2>
          <p className="text-white/70 text-base leading-relaxed">
            Connectez-vous pour accéder à votre espace et gérer votre établissement scolaire.
          </p>

          {/* Rôles disponibles */}
          <div className="space-y-2 pt-2">
            {[
              { role: 'Administrateur', desc: 'Accès complet au tableau de bord', color: 'bg-white/20' },
              { role: 'Enseignant', desc: 'Gestion des classes et matières', color: 'bg-white/10' },
              { role: 'Élève', desc: 'Consultation des notes et cours', color: 'bg-white/10' },
            ].map(({ role, desc, color }) => (
              <div key={role} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl ${color} backdrop-blur-sm`}>
                <div className="w-2 h-2 rounded-full bg-white/60 shrink-0" />
                <div>
                  <p className="text-white text-sm font-semibold leading-none">{role}</p>
                  <p className="text-white/50 text-xs mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative">
          <p className="text-white/40 text-xs">© 2026 SchoolPro. Tous droits réservés.</p>
        </div>
      </div>

      {/* ── Panneau droit (formulaire) ── */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md space-y-6">

          {/* Header mobile */}
          <Link to="/" className="lg:hidden flex items-center gap-2 mb-2">
            <div className="p-2 bg-primary rounded-xl">
              <BookOpenIcon className="h-5 w-5 text-primary-content" />
            </div>
            <span className="font-extrabold text-lg">SchoolPro</span>
          </Link>

          {/* Titre */}
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Connexion</h1>
            <p className="text-base-content/50 text-sm mt-1">
              Entrez vos identifiants pour accéder à votre espace.
            </p>
          </div>

          {/* Erreur générale */}
          {errors.general && (
            <div className="alert alert-error py-3">
              <ExclamationCircleIcon className="h-5 w-5 shrink-0" />
              <span className="text-sm">{errors.general}</span>
            </div>
          )}

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Email */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold">Adresse email</span>
              </label>
              <label className={`input input-bordered flex items-center gap-2 focus-within:input-primary ${errors.email ? 'input-error' : ''}`}>
                <EnvelopeIcon className="h-4 w-4 opacity-40 shrink-0" />
                <input
                  type="email"
                  name="email"
                  className="grow"
                  placeholder="exemple@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </label>
              {errors.email && (
                <label className="label py-0.5">
                  <span className="label-text-alt text-error flex items-center gap-1">
                    <ExclamationCircleIcon className="h-3 w-3" />
                    {Array.isArray(errors.email) ? errors.email[0] : errors.email}
                  </span>
                </label>
              )}
            </div>

            {/* Mot de passe */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold">Mot de passe</span>
                <Link to="/forgot-password" className="label-text-alt link link-primary text-xs">
                  Mot de passe oublié ?
                </Link>
              </label>
              <label className={`input input-bordered flex items-center gap-2 focus-within:input-primary ${errors.password ? 'input-error' : ''}`}>
                <LockClosedIcon className="h-4 w-4 opacity-40 shrink-0" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  className="grow"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="opacity-40 hover:opacity-100 transition-opacity"
                >
                  {showPassword
                    ? <EyeSlashIcon className="h-4 w-4" />
                    : <EyeIcon className="h-4 w-4" />}
                </button>
              </label>
              {errors.password && (
                <label className="label py-0.5">
                  <span className="label-text-alt text-error flex items-center gap-1">
                    <ExclamationCircleIcon className="h-3 w-3" />
                    {Array.isArray(errors.password) ? errors.password[0] : errors.password}
                  </span>
                </label>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              className={`btn btn-primary w-full mt-2 ${loading ? 'loading' : ''}`}
              disabled={loading}
            >
              {!loading && <ArrowRightIcon className="h-4 w-4" />}
              {loading ? 'Connexion en cours...' : 'Se connecter'}
            </button>
          </form>

          {/* Asehoy ny link ONLY raha tsy misy admin */}
          {!adminExists && (
            <p className="text-center text-sm text-base-content/50">
              Pas encore de compte administrateur ?{' '}
              <Link to="/register" className="text-primary font-semibold hover:underline">
                Créer un compte
              </Link>
            </p>
          )}

          {/* Divider info */}
          <div className="divider text-xs text-base-content/30">Information</div>
          <div className="bg-base-100 rounded-xl p-4 border border-base-200">
            <p className="text-xs text-base-content/50 text-center leading-relaxed">
              Les comptes <strong>élèves</strong> et <strong>enseignants</strong> sont créés par l'administrateur.
              Contactez votre établissement si vous n'avez pas encore vos identifiants.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
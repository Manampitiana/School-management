import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';  // ← VAOVAO
import axiosClient from '../services/axios';
import toast from 'react-hot-toast';
import {
  EnvelopeIcon, PhoneIcon, MapPinIcon,
  CheckCircleIcon, PaperAirplaneIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { useStateContext } from '../contexts/ContextProvider';

export default function Contact() {
  const { currentUser } = useStateContext();
  const [searchParams] = useSearchParams();  // ← /contact?school=3

  const [schoolInfo, setSchoolInfo] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', message: '', admin_id: null });
  const [sending, setSending] = useState(false);
  const [adminError, setAdminError] = useState(false);

  useEffect(() => {
    let resolvedAdminId = null;

    // ── Priorité 1: query param ?school=3 (visitor public) ───────────
    const schoolParam = searchParams.get('school');
    if (schoolParam) {
      resolvedAdminId = schoolParam;

    // ── Priorité 2: currentUser logged in (student/teacher/parent) ───
    } else if (currentUser) {
      if (currentUser.role === 'admin' || currentUser.role === 'superadmin') {
        resolvedAdminId = null; // Admin tsy tokony mampiasa ity
      } else {
        resolvedAdminId = currentUser.admin_id;
      }
    }

    if (!resolvedAdminId) {
      setAdminError(true);
      return;
    }

    setAdminError(false);

    // ── Pre-fill form ─────────────────────────────────────────────────
    setForm(prev => ({
      ...prev,
      admin_id: resolvedAdminId,
      name:  currentUser?.name  || '',
      email: currentUser?.email || '',
    }));

    // ── Fetch school info ─────────────────────────────────────────────
    axiosClient.get(`/public-settings/${resolvedAdminId}`)
      .then(({ data }) => setSchoolInfo(data))
      .catch(() => setAdminError(true));

  }, [currentUser, searchParams]);

  const handleChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.admin_id) return;
    setSending(true);
    try {
      await axiosClient.post('/contact', form);
      toast.success('Message envoyé ! Nous vous répondrons rapidement.');
      setForm(prev => ({ ...prev, message: '' }));
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors de l'envoi");
    } finally {
      setSending(false);
    }
  };

  // ── Admin bloqué ──────────────────────────────────────────────────────
  if (currentUser?.role === 'admin' || currentUser?.role === 'superadmin') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="alert alert-warning max-w-md shadow-lg">
          <ExclamationTriangleIcon className="h-6 w-6 shrink-0" />
          <span>
            En tant qu'administrateur, utilisez le tableau de bord
            pour contacter le support.
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-base-100 to-base-200 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4">
            <EnvelopeIcon className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            {schoolInfo?.school_name ?? 'Contactez-nous'}
          </h1>
          <p className="mt-2 text-base-content/70 max-w-2xl mx-auto">
            Une question ou une suggestion ? Notre équipe est à votre écoute.
          </p>
        </div>

        {/* Error raha tsy misy admin_id */}
        {adminError && (
          <div className="alert alert-error max-w-lg mx-auto mb-8 shadow">
            <ExclamationTriangleIcon className="h-5 w-5 shrink-0" />
            <span>
              Établissement non identifié. Veuillez utiliser le lien
              fourni par votre école.
            </span>
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">

          {/* ── Formulaire ── */}
          <div className="card bg-base-100 shadow-xl border border-base-200">
            <div className="card-body p-6 md:p-8">
              <h2 className="card-title text-xl mb-6">Envoyez-nous un message</h2>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-medium">Nom complet</span>
                  </label>
                  <input type="text" name="name"
                    placeholder="Votre nom"
                    className="input input-bordered w-full"
                    value={form.name} onChange={handleChange} required />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-medium">Adresse email</span>
                  </label>
                  <input type="email" name="email"
                    placeholder="votre@email.com"
                    className="input input-bordered w-full"
                    value={form.email} onChange={handleChange} required />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-medium">Message</span>
                  </label>
                  <textarea name="message"
                    placeholder="Décrivez votre demande..."
                    rows="5"
                    className="textarea textarea-bordered w-full"
                    value={form.message} onChange={handleChange} required />
                </div>

                <button type="submit"
                  disabled={sending || !form.admin_id}
                  className="btn btn-primary w-full gap-2">
                  {sending ? (
                    <><span className="loading loading-spinner loading-xs" />Envoi...</>
                  ) : (
                    <><PaperAirplaneIcon className="h-5 w-5" />Envoyer le message</>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* ── Infos école ── */}
          <div className="space-y-6">
            <div className="card bg-base-100 shadow-xl border border-base-200">
              <div className="card-body p-6 md:p-8">
                <h2 className="card-title text-xl mb-4">Nos coordonnées</h2>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-primary/10 rounded-lg shrink-0">
                      <EnvelopeIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Email</p>
                      <p className="text-base-content/70">{schoolInfo?.school_email ?? '—'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-primary/10 rounded-lg shrink-0">
                      <PhoneIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Téléphone</p>
                      <p className="text-base-content/70">{schoolInfo?.school_phone ?? '—'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-primary/10 rounded-lg shrink-0">
                      <MapPinIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Adresse</p>
                      <p className="text-base-content/70">{schoolInfo?.school_address ?? '—'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {currentUser && !adminError && (
              <div className="alert alert-success shadow">
                <CheckCircleIcon className="h-5 w-5 shrink-0" />
                <span>Connecté en tant que <strong>{currentUser.name}</strong>. Vos infos sont pré-remplies.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
// src/pages/Contact.jsx
import { useEffect, useState } from 'react';
import axiosClient from '../services/axios';
import toast from 'react-hot-toast';
import { 
  EnvelopeIcon, 
  PhoneIcon, 
  MapPinIcon, 
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { useStateContext } from '../contexts/ContextProvider';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '',  admin_id: null, });
  const [sending, setSending] = useState(false);
  const { currentUser } = useStateContext();

  // Raha tiana ho azo avy amin'ny backend ny info momba ny sekoly
  // Eto dia mampiasa angona raikitra isika (fa azo ovaina)
//   const schoolContact = {
//     email: 'contact@ecole.mg',
//     phone: '+261 34 00 000 00',
//     address: 'Antananarivo, Madagascar',
//     hours: 'Lun - Ven: 8h00 - 17h00'
//   };

  // useEffect(() => {
  //   document.title = 'Contactez-nous - Gestion École';
  // }, []);
  useEffect(() => {
    if (currentUser) {
      setForm(prev => ({
        ...prev,
        admin_id: currentUser.admin_id || currentUser.id,
        name: currentUser.name || '',
        email: currentUser.email || ''
      }));
    }
  }, [currentUser]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   setSending(true);
  //   try {
  //     await axiosClient.post('/contact', form);
  //     toast.success('Message envoyé ! Nous vous répondrons rapidement.');
  //     setForm({ name: '', email: '', message: '' });
  //   } catch (error) {
  //     const msg = error.response?.data?.message || 'Erreur lors de l\'envoi';
  //     toast.error(msg);
  //   } finally {
  //     setSending(false);
  //   }
  // };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
  
    try {
      await axiosClient.post('/contact', form);
  
      toast.success('Message envoyé ! Nous vous répondrons rapidement.');
  
      setForm(prev => ({
        ...prev,
        message: ''
      }));
  
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'envoi');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-base-100 to-base-200 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header avec illustration */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4">
            <EnvelopeIcon className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Contactez-nous
          </h1>
          <p className="mt-2 text-base-content/70 max-w-2xl mx-auto">
            Une question, un problème technique ou une suggestion ? Notre équipe est à votre écoute.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Formulaire */}
          <div className="card bg-base-100 shadow-xl border border-base-200">
            <div className="card-body p-6 md:p-8">
              <h2 className="card-title text-xl mb-2">Envoyez-nous un message</h2>
              <p className="text-base-content/60 text-sm mb-6">
                Remplissez le formulaire ci-dessous, nous vous répondrons dans les plus brefs délais.
              </p>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text font-medium">Nom complet</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Votre nom"
                    className="input input-bordered w-full focus:input-primary transition-all"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text font-medium">Adresse email</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    placeholder="votre@email.com"
                    className="input input-bordered w-full focus:input-primary transition-all"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text font-medium">Message</span>
                  </label>
                  <textarea
                    name="message"
                    placeholder="Décrivez votre demande..."
                    rows="5"
                    className="textarea textarea-bordered w-full focus:input-primary transition-all"
                    value={form.message}
                    onChange={handleChange}
                    required
                  ></textarea>
                </div>

                <div className="flex justify-end mt-4">
                  <button
                    type="submit"
                    disabled={sending}
                    className="btn btn-primary gap-2 px-6"
                  >
                    {sending ? (
                      <>
                        <span className="loading loading-spinner loading-xs" />
                        Envoi en cours...
                      </>
                    ) : (
                      <>
                        <EnvelopeIcon className="h-5 w-5" />
                        Envoyer le message
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Informations de contact */}
          <div className="space-y-6">
            <div className="card bg-base-100 shadow-xl border border-base-200">
              <div className="card-body p-6 md:p-8">
                <h2 className="card-title text-xl mb-4">Nos coordonnées</h2>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <EnvelopeIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Email</p>
                      <a href={`mailto:${currentUser?.email}`} className="text-base-content/70 hover:text-primary transition">
                        {currentUser?.email}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <PhoneIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Téléphone</p>
                      <a href={`tel:${currentUser?.phone}`} className="text-base-content/70 hover:text-primary transition">
                        {currentUser?.phone}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <MapPinIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Adresse</p>
                      <p className="text-base-content/70">{currentUser?.address}</p>
                    </div>
                  </div>
                  {/* <div className="flex items-start gap-4">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <ClockIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Horaires d'ouverture</p>
                      <p className="text-base-content/70">{currentUser?.hours}</p>
                    </div>
                  </div> */}
                </div>
              </div>
            </div>

            {/* Carte (optionnel) */}
            <div className="card bg-base-100 shadow-xl border border-base-200 overflow-hidden">
              <div className="card-body p-0">
                <iframe
                  title="map"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3979.789742232512!2d47.5246!3d-18.8792!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x21f07e5a4d9c7b2f%3A0x8f4e5a6b7c8d9e0f!2sAntananarivo%2C%20Madagascar!5e0!3m2!1sfr!2smg!4v1612345678901!5m2!1sfr!2smg"
                  width="100%"
                  height="200"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  className="w-full"
                ></iframe>
              </div>
            </div>

            {/* Message si l'utilisateur est connecté */}
            {currentUser && (
              <div className="alert alert-success shadow-lg">
                <CheckCircleIcon className="h-5 w-5" />
                <span>Vous êtes connecté en tant que <strong>{currentUser.name}</strong>. Votre email est pré-rempli ? <button className="link link-primary" onClick={() => setForm(prev => ({ ...prev, email: currentUser.email, name: currentUser.name }))}>Utiliser mes infos</button></span>
              </div>
            )}
          </div>
        </div>

        {/* FAQ rapide (optionnel) */}
        <div className="mt-16 text-center">
          <p className="text-base-content/50 text-sm">
            Vous préférez consulter notre <a href="/#faq" className="link link-primary">FAQ</a> ?
          </p>
        </div>
      </div>
    </div>
  );
}
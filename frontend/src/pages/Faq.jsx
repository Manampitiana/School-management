// src/pages/Faq.jsx
import { useEffect, useState } from 'react';
import axiosClient from '../services/axios';
import toast from 'react-hot-toast';
import { 
  ChevronDownIcon, 
  QuestionMarkCircleIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
  EnvelopeIcon
} from '@heroicons/react/24/outline';

// Composant Accordion (mipaka/mihidy)
function FaqItem({ question, answer, isOpen, onClick }) {
  return (
    <div className="border border-base-200 rounded-xl bg-base-100 shadow-sm hover:shadow-md transition-shadow">
      <button
        onClick={onClick}
        className="w-full px-6 py-4 flex items-center justify-between text-left font-medium focus:outline-none"
      >
        <span className="text-base md:text-lg font-semibold">{question}</span>
        <ChevronDownIcon 
          className={`h-5 w-5 text-base-content/50 transition-transform duration-300 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? 'max-h-96' : 'max-h-0'
        }`}
      >
        <div className="px-6 pb-5 pt-0 text-base-content/70 border-t border-base-200">
          <p className="whitespace-pre-line">{answer}</p>
        </div>
      </div>
    </div>
  );
}

export default function Faq() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openIndex, setOpenIndex] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    document.title = 'Foire aux questions - Gestion École';
    fetchFaqs();
  }, []);

  const fetchFaqs = async () => {
    try {
      // Maka avy amin'ny backend
      const res = await axiosClient.get('/faq');
      setFaqs(res.data);
    } catch (error) {
      // Raha tsy misy backend na erreur, mampiasa données statiques
      console.error('Erreur chargement FAQ', error);
      setFaqs(staticFaqs);
      toast.error('Utilisation des données de démonstration');
    } finally {
      setLoading(false);
    }
  };

  // Fanivanana amin'ny fikarohana
  const filteredFaqs = faqs.filter(faq =>
    faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Raha miandry
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <span className="loading loading-spinner loading-lg text-primary" />
          <p className="text-base-content/50">Chargement des questions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-base-100 to-base-200 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4">
            <QuestionMarkCircleIcon className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Foire aux questions
          </h1>
          <p className="mt-2 text-base-content/70 max-w-2xl mx-auto">
            Retrouvez les réponses aux questions les plus fréquemment posées.
          </p>
        </div>

        {/* Barre de recherche */}
        <div className="mb-8">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-base-content/40" />
            <input
              type="text"
              placeholder="Rechercher une question..."
              className="input input-bordered w-full pl-10 pr-10 py-3 focus:input-primary"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2"
              >
                <XMarkIcon className="h-5 w-5 text-base-content/40 hover:text-base-content" />
              </button>
            )}
          </div>
        </div>

        {/* Résultat de recherche */}
        {searchTerm && (
          <p className="text-sm text-base-content/50 mb-4">
            {filteredFaqs.length} résultat{filteredFaqs.length > 1 ? 's' : ''} pour "{searchTerm}"
          </p>
        )}

        {/* Liste des FAQ */}
        {filteredFaqs.length === 0 ? (
          <div className="text-center py-16 bg-base-100 rounded-xl border border-base-200">
            <QuestionMarkCircleIcon className="h-12 w-12 mx-auto text-base-content/30" />
            <p className="mt-2 text-base-content/50">Aucune question ne correspond à votre recherche.</p>
            <button
              onClick={() => setSearchTerm('')}
              className="btn btn-primary btn-sm mt-4"
            >
              Voir toutes les questions
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredFaqs.map((faq, idx) => (
              <FaqItem
                key={faq.id || idx}
                question={faq.question}
                answer={faq.answer}
                isOpen={openIndex === idx}
                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
              />
            ))}
          </div>
        )}

        {/* Message si besoin d'aide supplémentaire */}
        <div className="mt-12 text-center p-6 bg-base-100 rounded-xl border border-base-200">
          <p className="text-base-content/70">
            Vous n'avez pas trouvé de réponse à votre question ?
          </p>
          <a href="/contact" className="btn btn-outline btn-primary mt-3 gap-2">
            <EnvelopeIcon className="h-4 w-4" />
            Contactez-nous
          </a>
        </div>
      </div>
    </div>
  );
}

// Données statiques par défaut (si pas de backend)
const staticFaqs = [
  {
    id: 1,
    question: "Comment créer un compte parent ?",
    answer: "Pour créer un compte parent, veuillez contacter l'administration de l'école. Un email avec vos identifiants vous sera envoyé."
  },
  {
    id: 2,
    question: "Comment accéder aux notes de mon enfant ?",
    answer: "Connectez-vous à votre espace parent, puis rendez-vous dans la rubrique 'Notes de mon enfant'. Vous pourrez consulter toutes les notes par matière et par trimestre."
  },
  {
    id: 3,
    question: "Puis-je modifier mes informations personnelles ?",
    answer: "Oui, connectez-vous à votre compte et allez dans 'Mon profil'. Vous pourrez modifier votre nom, email, téléphone et photo."
  },
  {
    id: 4,
    question: "Comment réinitialiser mon mot de passe ?",
    answer: "Sur la page de connexion, cliquez sur 'Mot de passe oublié'. Un lien de réinitialisation vous sera envoyé par email."
  },
  {
    id: 5,
    question: "L'application est-elle disponible sur mobile ?",
    answer: "Notre plateforme est responsive et s'adapte à tous les appareils (mobile, tablette, ordinateur). Vous pouvez y accéder via le navigateur de votre téléphone."
  },
  {
    id: 6,
    question: "Comment contacter un enseignant ?",
    answer: "Utilisez le formulaire de contact ou envoyez un email directement à l'enseignant via son adresse professionnelle (disponible dans son profil)."
  },
];
import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import axiosClient from "../services/axios";
import toast from "react-hot-toast";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token");
  const email = searchParams.get("email");

  const [password, setPassword] = useState("");
  const [password_confirmation, setPasswordConfirmation] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axiosClient.post("/reset-password", {
        token,
        email,
        password,
        password_confirmation,
      });

      toast.success("Mot de passe réinitialisé avec succès !");
      setPassword("");
      setPasswordConfirmation("");
    } catch (error) {
      toast.error(error.response?.data?.message || "Erreur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200">
      <div className="card w-full max-w-md bg-base-100 shadow-xl">
        <div className="card-body">

          <h2 className="card-title text-2xl font-bold text-center justify-center">
            Réinitialiser le mot de passe
          </h2>

          <p className="text-center text-sm mb-4">
            Entrez votre nouveau mot de passe
          </p>

          <form onSubmit={handleSubmit}>

            <div className="form-control mb-4">
              <label className="label">
                <span className="label-text">Nouveau mot de passe</span>
              </label>
              <input
                type="password"
                className="input input-bordered"
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-control mb-4">
              <label className="label">
                <span className="label-text">Confirmer le mot de passe</span>
              </label>
              <input
                type="password"
                className="input input-bordered"
                placeholder="********"
                value={password_confirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className={`btn btn-primary w-full ${loading ? "loading" : ""}`}
              disabled={loading}
            >
              Réinitialiser
            </button>

          </form>

          <div className="text-center mt-4">
            <Link to="/login" className="link link-primary">
              Retour à la connexion
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}
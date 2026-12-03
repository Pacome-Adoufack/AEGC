import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "@/styles/Login.css";
import { API_BASE_URL } from "../Url";
import logo from "../../assets/logo.png";

export default function ForgotPassword() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError(t("auth.emailRequired"));
      return;
    }
    setError("");
    setMessage("");
    setSending(true);
    try {
      const response = await fetch(`${API_BASE_URL}/forgot-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.message || t("auth.forgotError"));
        setSending(false);
        return;
      }
      setMessage(t("auth.sentReset"));
      setTimeout(() => navigate("/login"), 3000);
    } catch (err) {
      console.error(err);
      setError(t("auth.retryLater"));
      setSending(false);
    }
  };
  return (
    <div className="lg-page">
      <div className="lg-card">
        <div className="lg-header">
          <img src={logo} alt="Logo AEGC" className="lg-logo" />
          <h1 className="lg-title">{t("auth.forgotTitle")}</h1>
          <p className="lg-subtitle">{t("auth.forgotSubtitle")}</p>
        </div>

        {message && <div className="lg-message lg-message--success">{message}</div>}
        {error && <div className="lg-message lg-message--error">{error}</div>}

        <form onSubmit={handleSubmit} className="lg-form">
          <div className="lg-field">
            <label htmlFor="email" className="lg-label">{t("auth.email")}</label>
            <input
              className="lg-input"
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jean.dupont@example.com"
              required
            />
          </div>
          <button type="submit" className="lg-submit" disabled={sending}>{t("auth.send")}</button>
        </form>

        <p className="lg-register-link">
          {t("auth.backTo")} <Link to="/login">{t("auth.login")}</Link>
        </p>
      </div>
    </div>
  );
}

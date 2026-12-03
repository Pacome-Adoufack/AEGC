import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "@/styles/Login.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { API_BASE_URL } from "../Url";
import logo from "../../assets/logo.png";

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

export default function ResetPassword() {
  const { t } = useTranslation();
  const { token } = useParams();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [linkState, setLinkState] = useState("checking"); // checking | valid | invalid
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE_URL}/reset-password/${token}`)
      .then((res) => setLinkState(res.ok ? "valid" : "invalid"))
      .catch(() => setLinkState("invalid"));
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!PASSWORD_RULE.test(newPassword)) {
      setError(t("auth.passwordInvalid"));
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t("auth.passwordMismatch"));
      return;
    }
    setError("");
    setSending(true);
    try {
      const response = await fetch(`${API_BASE_URL}/reset-password/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: newPassword }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || t("auth.resetError"));
        setSending(false);
        return;
      }
      setSuccess(true);
    } catch (err) {
      console.error(err);
      setError(t("auth.resetRequestError"));
      setSending(false);
    }
  };

  const header = (title, subtitle) => (
    <div className="lg-header">
      <img src={logo} alt="Logo AEGC" className="lg-logo" />
      <h1 className="lg-title">{title}</h1>
      {subtitle && <p className="lg-subtitle">{subtitle}</p>}
    </div>
  );

  if (success) {
    return (
      <div className="lg-page">
        <div className="lg-card">
          {header(t("auth.resetSuccessTitle"), t("auth.resetSuccessText"))}
          <Link to="/login" className="lg-submit" style={{ display: "block", textAlign: "center", textDecoration: "none" }}>
            {t("auth.login")}
          </Link>
        </div>
      </div>
    );
  }

  if (linkState === "invalid") {
    return (
      <div className="lg-page">
        <div className="lg-card">
          {header(t("auth.resetTitle"))}
          <div className="lg-message lg-message--error">{t("auth.resetLinkInvalid")}</div>
          <p className="lg-register-link">
            <Link to="/forgotpassword">{t("auth.resetNewLink")}</Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="lg-page">
      <div className="lg-card">
        {header(t("auth.resetTitle"), t("auth.resetSubtitle"))}

        {error && <div className="lg-message lg-message--error">{error}</div>}

        <form onSubmit={handleSubmit} className="lg-form">
          <div className="lg-field">
            <label htmlFor="newPassword" className="lg-label">{t("auth.newPassword")}</label>
            <div className="lg-password-wrapper">
              <input
                className="lg-input"
                id="newPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder={t("auth.newPasswordPlaceholder")}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="lg-eye-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={t("auth.showPassword")}
              >
                <i className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"}`} />
              </button>
            </div>
          </div>

          <div className="lg-field">
            <label htmlFor="confirmPassword" className="lg-label">{t("auth.confirmPassword")}</label>
            <input
              className="lg-input"
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder={t("auth.confirmPasswordPlaceholder")}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="lg-submit" disabled={sending || linkState === "checking"}>
            {sending ? t("auth.resetLoading") : t("auth.resetSubmit")}
          </button>
        </form>
      </div>
    </div>
  );
}

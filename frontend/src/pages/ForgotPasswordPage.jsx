import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { postJson } from "../api";
import PasswordField from "../components/PasswordField";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESEND_SECONDS = 60;

function ForgotPasswordPage() {
  const [step, setStep] = useState(1);   // 1 email, 2 code, 3 new password, 4 done
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // Count down the "resend code" timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const rules = [
    { label: "At least 6 characters", ok: newPassword.length >= 6 },
    { label: "One capital letter (A-Z)", ok: /[A-Z]/.test(newPassword) },
    { label: "One special character (@, #, !, $ ...)", ok: /[^A-Za-z0-9]/.test(newPassword) },
  ];
  const passwordOk = rules.every((rule) => rule.ok);

  function startOver() {
    setStep(1);
    setOtp("");
    setNewPassword("");
    setConfirm("");
    setError("");
    setInfo("");
  }

  // Step 1: ask for a code
  async function handleEmail(e) {
    e.preventDefault();
    setError("");

    if (!EMAIL_PATTERN.test(email)) {
      setError("Please enter a valid email, like name@mail.com");
      return;
    }

    setSubmitting(true);
    try {
      await postJson("/auth/forgot-password", { email });
      setInfo(`If ${email} is registered, we sent it a 6-digit code.`);
      setCooldown(RESEND_SECONDS);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    setError("");
    try {
      await postJson("/auth/forgot-password", { email });
      setInfo("A new code was sent. The old one no longer works.");
      setCooldown(RESEND_SECONDS);
    } catch (err) {
      setError(err.message);
    }
  }

  // Step 2: check the code
  async function handleOtp(e) {
    e.preventDefault();
    setError("");

    if (!/^\d{6}$/.test(otp)) {
      setError("The code has 6 digits");
      return;
    }

    setSubmitting(true);
    try {
      await postJson("/auth/verify-otp", { email, otp });
      setInfo("");
      setStep(3);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  // Step 3: save the new password
  async function handleReset(e) {
    e.preventDefault();
    setError("");

    if (!passwordOk) {
      setError("Your password does not meet all the rules below");
      return;
    }
    if (newPassword !== confirm) {
      setError("The two passwords do not match");
      return;
    }

    setSubmitting(true);
    try {
      await postJson("/auth/reset-password", { email, otp, newPassword });
      setStep(4);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container">
      <div className="auth-card">
        {step === 1 && (
          <>
            <p className="step-label">Step 1 of 3</p>
            <h1>Forgot your password?</h1>
            <p className="auth-sub">
              Enter your email and we will send you a 6-digit code.
            </p>

            <form onSubmit={handleEmail} noValidate>
              <label className="field">
                <span>Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </label>

              {error && <p className="form-error">{error}</p>}

              <button className="btn" type="submit" disabled={submitting}>
                {submitting ? "Sending..." : "Send code"}
              </button>
            </form>
          </>
        )}

        {step === 2 && (
          <>
            <p className="step-label">Step 2 of 3</p>
            <h1>Enter the code</h1>
            <p className="auth-sub">The code expires in 10 minutes.</p>

            {info && <p className="form-info">{info}</p>}

            <form onSubmit={handleOtp} noValidate>
              <label className="field">
                <span>6-digit code</span>
                <input
                  className="otp-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  autoComplete="one-time-code"
                  placeholder="000000"
                />
              </label>

              {error && <p className="form-error">{error}</p>}

              <button className="btn" type="submit" disabled={submitting}>
                {submitting ? "Checking..." : "Verify code"}
              </button>
            </form>

            <div className="link-row">
              <button
                className="link-btn"
                onClick={handleResend}
                disabled={cooldown > 0}
              >
                {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
              </button>
              <button className="link-btn" onClick={startOver}>
                Use a different email
              </button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <p className="step-label">Step 3 of 3</p>
            <h1>Choose a new password</h1>
            <p className="auth-sub">Almost done.</p>

            <form onSubmit={handleReset} noValidate>
                           <PasswordField
                label="New password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
              />

              <ul className="password-rules">
                {rules.map((rule) => (
                  <li key={rule.label} className={rule.ok ? "ok" : ""}>
                    {rule.ok ? "✓" : "○"} {rule.label}
                  </li>
                ))}
              </ul>

              <PasswordField
                label="Confirm new password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
              />

              {error && <p className="form-error">{error}</p>}

              <button className="btn" type="submit" disabled={submitting}>
                {submitting ? "Saving..." : "Change password"}
              </button>
            </form>

            <div className="link-row">
              <button className="link-btn" onClick={startOver}>
                Start over
              </button>
            </div>
          </>
        )}

        {step === 4 && (
          <div className="success-box">
            <div className="success-icon">✓</div>
            <h1>Password changed</h1>
            <p className="auth-sub">You can now log in with your new password.</p>
            <Link to="/login" className="btn btn-link">
              Go to login
            </Link>
          </div>
        )}

        {step < 4 && (
          <p className="auth-switch">
            Remembered it? <Link to="/login">Back to login</Link>
          </p>
        )}
      </div>
    </main>
  );
}

export default ForgotPasswordPage;
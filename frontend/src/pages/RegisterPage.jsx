import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PasswordField from "../components/PasswordField";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // The password rules, checked on every keystroke
  const rules = [
    { label: "At least 6 characters", ok: password.length >= 6 },
    { label: "One capital letter (A-Z)", ok: /[A-Z]/.test(password) },
    { label: "One special character (@, #, !, $ ...)", ok: /[^A-Za-z0-9]/.test(password) },
  ];
  const passwordOk = rules.every((rule) => rule.ok);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (name.trim() === "") {
      setError("Please enter your name");
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      setError("Please enter a valid email, like name@mail.com");
      return;
    }
    if (!passwordOk) {
      setError("Your password does not meet all the rules below");
      return;
    }

    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container">
      <div className="auth-card">
        <h1>Create your account</h1>
        <p className="auth-sub">It takes less than a minute.</p>

        <form onSubmit={handleSubmit} noValidate>
          <label className="field">
            <span>Full name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
            />
          </label>

          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </label>

          <PasswordField
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />

          <ul className="password-rules">
            {rules.map((rule) => (
              <li key={rule.label} className={rule.ok ? "ok" : ""}>
                {rule.ok ? "✓" : "○"} {rule.label}
              </li>
            ))}
          </ul>

          {error && <p className="form-error">{error}</p>}

          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </main>
  );
}

export default RegisterPage;
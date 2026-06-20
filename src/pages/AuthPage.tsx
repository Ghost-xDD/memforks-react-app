import { useState } from "react";
import { AppError, handleError } from "../utils/AppError";
import "./AuthPage.css";

type Mode = "login" | "register";

interface AuthResult {
  token: string;
  user: { email: string; name: string };
}

// Simulated auth handler — uses AppError convention throughout.
async function signIn(email: string, password: string): Promise<AuthResult> {
  await new Promise((r) => setTimeout(r, 900)); // simulates bcrypt cost=12
  if (!email.includes("@")) {
    throw new AppError("AUTH_INVALID_CREDENTIALS", "Invalid email address.", 400);
  }
  if (password.length < 6) {
    throw new AppError("AUTH_INVALID_CREDENTIALS", "Password too short.", 400);
  }
  if (email === "locked@acme.dev") {
    throw new AppError("AUTH_RATE_LIMITED", "Too many attempts. Try again in 15 minutes.", 429);
  }
  return { token: "tok_demo_abc123", user: { email, name: email.split("@")[0] } };
}

async function register(email: string, password: string, name: string): Promise<AuthResult> {
  await new Promise((r) => setTimeout(r, 1100)); // bcrypt hash on register
  if (!email.includes("@")) {
    throw new AppError("AUTH_INVALID_CREDENTIALS", "Invalid email address.", 400);
  }
  if (password.length < 8) {
    throw new AppError("AUTH_INVALID_CREDENTIALS", "Password must be at least 8 characters.", 400);
  }
  if (email === "taken@acme.dev") {
    throw new AppError("AUTH_USER_NOT_FOUND", "An account with that email already exists.", 409);
  }
  return { token: "tok_demo_new456", user: { email, name } };
}

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AppError | null>(null);
  const [success, setSuccess] = useState<AuthResult | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const result = mode === "login"
        ? await signIn(email, password)
        : await register(email, password, name);
      setSuccess(result);
    } catch (err) {
      setError(handleError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <h1>{mode === "login" ? "Sign in" : "Create account"}</h1>
          <p>{mode === "login" ? "Welcome back to Acme." : "Get started with Acme."}</p>
        </div>

        <div className="auth-tabs">
          <button
            className={mode === "login" ? "tab active" : "tab"}
            onClick={() => { setMode("login"); setError(null); setSuccess(null); }}
          >Sign in</button>
          <button
            className={mode === "register" ? "tab active" : "tab"}
            onClick={() => { setMode("register"); setError(null); setSuccess(null); }}
          >Register</button>
        </div>

        {success ? (
          <div className="success-box">
            <div className="success-icon">✓</div>
            <p>Signed in as <strong>{success.user.email}</strong></p>
            <code className="token">{success.token}</code>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form">
            {mode === "register" && (
              <div className="field">
                <label>Full name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Smith"
                  required
                />
              </div>
            )}
            <div className="field">
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@acme.dev"
                required
              />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "register" ? "At least 8 characters" : "••••••••"}
                required
              />
            </div>

            {error && (
              <div className="error-box">
                <span className="error-code">{error.code}</span>
                <span>{error.message}</span>
              </div>
            )}

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? (
                <span className="spinner">
                  <span className="spinner-dot" />
                  {mode === "login" ? "Signing in…" : "Creating account…"}
                </span>
              ) : mode === "login" ? "Sign in" : "Create account"}
            </button>
          </form>
        )}

        <div className="auth-meta">
          <p className="hint">
            Try <code>locked@acme.dev</code> to trigger a rate-limit error,
            or <code>taken@acme.dev</code> to trigger a duplicate account error.
          </p>
          <div className="latency-note">
            <span className="latency-label">Auth latency</span>
            <span className="latency-value">~900ms · bcrypt cost=12</span>
          </div>
        </div>
      </div>

      <div className="code-panel">
        <div className="code-panel-header">
          <span>feat/auth</span>
          <span className="file-tag">src/utils/AppError.ts</span>
        </div>
        <pre className="code-block">{`// Convention taught via MemForks on feat/auth
// Always wrap in AppError — never throw raw.

throw new AppError(
  "AUTH_INVALID_CREDENTIALS",
  "Invalid email address.",
  400
);`}</pre>
        <div className="memforks-badge">
          <span className="mf-dot" />
          <span>Convention committed to <code>feat/auth</code> via MemForks</span>
        </div>
      </div>
    </div>
  );
}

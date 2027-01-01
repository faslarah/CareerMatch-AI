import { ArrowLeft, ArrowRight, BriefcaseBusiness, CheckCircle2, KeyRound, Mail } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import api, { getErrorMessage } from "../services/api";

function AuthLayout({ title, subtitle, children }) {
  return (
    <main className="auth-page">
      <section className="auth-panel">
        <Link to="/" className="brand"><span className="brand-mark">C</span><span>CareerMatch<span className="brand-ai"> AI</span></span></Link>
        <div className="auth-form-wrap">{children}</div>
          <p className="auth-foot">© {new Date().getFullYear()} CareerMatch AI. Built for your next chapter.</p>
      </section>
      <aside className="auth-aside">
        <div className="auth-aside-content">
          <div className="aside-icon"><BriefcaseBusiness size={22} /></div>
          <p className="eyebrow light">YOUR CAREER, IN FOCUS</p>
          <h1>{title}</h1>
          <p>{subtitle}</p>
          <div className="aside-check"><CheckCircle2 size={17} /> Match your strengths to meaningful roles</div>
          <div className="aside-check"><CheckCircle2 size={17} /> Get clear, practical next steps</div>
        </div>
        <div className="aside-shape" />
      </aside>
    </main>
  );
}

export function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/token/", form);
      localStorage.setItem("accessToken", data.access);
      localStorage.setItem("refreshToken", data.refresh);
      await onLogin();
      navigate("/dashboard");
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };
  return (
    <AuthLayout title={<>A better next step<br />starts here.</>} subtitle="Get a clearer view of where your experience can take you.">
      <Link className="back-link" to="/"><ArrowLeft size={16} /> Back to home</Link>
      <p className="eyebrow">WELCOME BACK</p><h2>Sign in to your account</h2><p className="muted">Pick up where your career journey left off.</p>
      <form className="form-stack" onSubmit={submit}>
        <label>Username<input autoComplete="username" required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="Your username" /></label>
        <label>Password<input type="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Enter your password" /></label>
        {error && <div className="alert error">{error}</div>}
        <button className="button primary full" disabled={loading}>{loading ? "Signing in..." : "Sign in"} <ArrowRight size={17} /></button>
      </form>
      <div className="auth-links-row">
        <Link className="inline-link" to="/forgot-password">Forgot password?</Link>
        <span className="auth-sep">·</span>
        <span className="auth-switch">New here? <Link to="/register">Create an account</Link></span>
      </div>
    </AuthLayout>
  );
}

export function RegisterPage({ onLogin }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "", first_name: "", last_name: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/accounts/register/", form);
      const { data } = await api.post("/auth/token/", { username: form.username, password: form.password });
      localStorage.setItem("accessToken", data.access);
      localStorage.setItem("refreshToken", data.refresh);
      await onLogin();
      navigate("/dashboard");
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };
  return (
    <AuthLayout title={<>Find the work<br />that fits you.</>} subtitle="Build a profile that brings the right opportunities into focus.">
      <Link className="back-link" to="/"><ArrowLeft size={16} /> Back to home</Link>
      <p className="eyebrow">GET STARTED</p><h2>Create your account</h2><p className="muted">It only takes a minute to get started.</p>
      <form className="form-stack" onSubmit={submit}>
        <div className="form-row">
          <label>First name<input value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} /></label>
          <label>Last name<input value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} /></label>
        </div>
        <label>Username<input autoComplete="username" required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></label>
        <label>Email<input type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Password<input type="password" autoComplete="new-password" minLength="8" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><small>Use at least 8 characters.</small></label>
        {error && <div className="alert error">{error}</div>}
        <button className="button primary full" disabled={loading}>{loading ? "Creating account..." : "Create account"} <ArrowRight size={17} /></button>
      </form>
      <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
    </AuthLayout>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const { data } = await api.post("/accounts/password-reset/", { email });
      setSent(true);
      setNotice(data.detail || "Check your email for a reset link.");
      // In dev mode the token is returned directly
      if (data.token) setToken(data.token);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title={<>Reset your<br />password.</>} subtitle="Enter your email and we'll send you a reset link.">
      <Link className="back-link" to="/login"><ArrowLeft size={16} /> Back to sign in</Link>
      <p className="eyebrow">ACCOUNT RECOVERY</p>
      <h2>Forgot your password?</h2>
      <p className="muted">We'll email you a secure link to reset it.</p>
      {!sent ? (
        <form className="form-stack" onSubmit={submit}>
          <label><Mail size={15} /> Email address<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label>
          {error && <div className="alert error">{error}</div>}
          <button className="button primary full" disabled={loading}>{loading ? "Sending..." : "Send reset link"} <ArrowRight size={17} /></button>
        </form>
      ) : (
        <div className="form-stack">
          <div className="alert success">{notice}</div>
          {token && (
            <div className="dev-token-box">
              <p className="eyebrow">DEV MODE — RESET TOKEN</p>
              <code className="token-display">{token}</code>
              <p className="small-note">Copy this token and paste it on the reset page. In production this would arrive by email.</p>
              <Link className="button primary full" to={`/reset-password?token=${token}`}>Continue to reset <ArrowRight size={16} /></Link>
            </div>
          )}
          <p className="auth-switch"><Link to="/login">Back to sign in</Link></p>
        </div>
      )}
    </AuthLayout>
  );
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = [new URLSearchParams(window.location.search)];
  const [token, setToken] = useState(searchParams.get("token") || "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (password !== confirm) { setError("Passwords do not match."); return; }
    setError(""); setLoading(true);
    try {
      await api.post("/accounts/password-reset/confirm/", { token, password });
      navigate("/login?reset=1");
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title={<>Choose a new<br />password.</>} subtitle="Pick something strong that you haven't used before.">
      <Link className="back-link" to="/login"><ArrowLeft size={16} /> Back to sign in</Link>
      <p className="eyebrow">RESET PASSWORD</p>
      <h2>Set a new password</h2>
      <form className="form-stack" onSubmit={submit}>
        {!searchParams.get("token") && (
          <label><KeyRound size={15} /> Reset token<input value={token} onChange={(e) => setToken(e.target.value)} placeholder="Paste your reset token" /></label>
        )}
        <label>New password<input type="password" autoComplete="new-password" minLength="8" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" /></label>
        <label>Confirm password<input type="password" autoComplete="new-password" minLength="8" required value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Same password again" /></label>
        {error && <div className="alert error">{error}</div>}
        <button className="button primary full" disabled={loading || !token}>{loading ? "Resetting..." : "Reset password"} <ArrowRight size={17} /></button>
      </form>
    </AuthLayout>
  );
}

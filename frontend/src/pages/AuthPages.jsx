import { ArrowLeft, ArrowRight, BriefcaseBusiness, CheckCircle2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import api, { getErrorMessage } from "../services/api";

function AuthLayout({ title, subtitle, children }) {
  return (
    <main className="auth-page">
      <section className="auth-panel">
        <Link to="/" className="brand"><span className="brand-mark">C</span><span>CareerMatch<span className="brand-ai"> AI</span></span></Link>
        <div className="auth-form-wrap">{children}</div>
        <p className="auth-foot">© 2025 CareerMatch AI. Built for your next chapter.</p>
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
      <p className="auth-switch">New to CareerMatch? <Link to="/register">Create an account</Link></p>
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

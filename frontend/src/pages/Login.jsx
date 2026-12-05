import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../api/clients";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const u = await login(form.email, form.password);
      navigate(location.state?.from || (u?.role === "ADMIN" ? "/admin/courses" : "/"), { replace: true });
    } catch (err) {
      setError(errorMessage(err, "Email or password is incorrect."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="panel mx-auto max-w-sm">
      <h1 className="mb-1 text-2xl font-extrabold tracking-tight">Log in</h1>
      {location.state?.registered && <p className="mb-3 text-sm text-brand">Account created. Log in to continue.</p>}
      <form onSubmit={submit} className="mt-4 space-y-4">
        <div><label className="label" htmlFor="email">Email</label>
          <input id="email" className="input" type="email" required value={form.email} onChange={set("email")} autoComplete="email" /></div>
        <div><label className="label" htmlFor="password">Password</label>
          <input id="password" className="input" type="password" required value={form.password} onChange={set("password")} autoComplete="current-password" /></div>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? "Logging in..." : "Log in"}</button>
      </form>
      <p className="mt-4 text-sm text-slate-600">New here? <Link className="font-semibold text-brand" to="/register">Create an account</Link></p>
    </div>
  );
}

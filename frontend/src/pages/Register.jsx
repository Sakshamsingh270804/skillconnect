import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../api/clients";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await register(form.name, form.email, form.password);
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setError(errorMessage(err, "Could not create the account. That email may already be registered."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="panel mx-auto max-w-sm">
      <h1 className="mb-1 text-2xl font-extrabold tracking-tight">Create your account</h1>
      <form onSubmit={submit} className="mt-4 space-y-4">
        <div><label className="label" htmlFor="name">Name</label>
          <input id="name" className="input" required value={form.name} onChange={set("name")} autoComplete="name" /></div>
        <div><label className="label" htmlFor="email">Email</label>
          <input id="email" className="input" type="email" required value={form.email} onChange={set("email")} autoComplete="email" /></div>
        <div><label className="label" htmlFor="password">Password</label>
          <input id="password" className="input" type="password" required minLength={6} value={form.password} onChange={set("password")} autoComplete="new-password" /></div>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? "Creating account..." : "Sign up"}</button>
      </form>
      <p className="mt-4 text-sm text-slate-600">Already have an account? <Link className="font-semibold text-brand" to="/login">Log in</Link></p>
    </div>
  );
}

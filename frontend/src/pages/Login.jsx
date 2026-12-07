import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/Toast";
import { errorMessage } from "../api/clients";
import { validateLogin } from "../utils/validate";
import Field, { inputClass } from "../components/Field";

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => {
    setForm({ ...form, [k]: e.target.value });
    setErrors({ ...errors, [k]: undefined });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const v = validateLogin(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    try {
      const u = await login(form.email.trim(), form.password);
      toast.success(`Welcome back, ${u?.name || u?.email}.`);
      navigate(location.state?.from || (u?.role === "ADMIN" ? "/admin/courses" : "/"), { replace: true });
    } catch (err) {
      setError(errorMessage(err, "Email or password is incorrect."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="panel mx-auto max-w-sm">
      <h1 className="text-2xl font-extrabold tracking-tight">Log in</h1>
      {location.state?.registered && <p className="mt-2 text-sm text-brand">Account created. Log in to continue.</p>}
      <form onSubmit={submit} noValidate className="mt-5 space-y-4">
        <Field label="Email" id="email" error={errors.email}>
          <input id="email" type="email" className={inputClass(errors.email)} value={form.email} onChange={set("email")} autoComplete="email" />
        </Field>
        <Field label="Password" id="password" error={errors.password}>
          <input id="password" type="password" className={inputClass(errors.password)} value={form.password} onChange={set("password")} autoComplete="current-password" />
        </Field>
        {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? "Logging in..." : "Log in"}</button>
        <button type="button" className="btn-ghost w-full" onClick={() => { setErrors({}); setForm({ email: "admin@skillconnect.com", password: "admin123" }); }}>
          Fill demo admin login
        </button>
      </form>
      <p className="mt-5 text-sm text-slate-600">New here? <Link className="font-semibold text-brand" to="/register">Create an account</Link></p>
    </div>
  );
}

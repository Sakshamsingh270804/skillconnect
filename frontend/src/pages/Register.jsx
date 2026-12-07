import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/Toast";
import { errorMessage } from "../api/clients";
import { validateRegister } from "../utils/validate";
import Field, { inputClass } from "../components/Field";

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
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
    const v = validateRegister(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    try {
      await register(form.name.trim(), form.email.trim(), form.password);
      toast.success("Account created. Please log in.");
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setError(errorMessage(err, "Could not create the account. That email may already be registered."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="panel mx-auto max-w-sm">
      <h1 className="text-2xl font-extrabold tracking-tight">Create your account</h1>
      <form onSubmit={submit} noValidate className="mt-5 space-y-4">
        <Field label="Full name" id="name" error={errors.name}>
          <input id="name" className={inputClass(errors.name)} value={form.name} onChange={set("name")} autoComplete="name" />
        </Field>
        <Field label="Email" id="email" error={errors.email}>
          <input id="email" type="email" className={inputClass(errors.email)} value={form.email} onChange={set("email")} autoComplete="email" />
        </Field>
        <Field label="Password" id="password" error={errors.password} hint="At least 6 characters.">
          <input id="password" type="password" className={inputClass(errors.password)} value={form.password} onChange={set("password")} autoComplete="new-password" />
        </Field>
        <Field label="Confirm password" id="confirm" error={errors.confirm}>
          <input id="confirm" type="password" className={inputClass(errors.confirm)} value={form.confirm} onChange={set("confirm")} autoComplete="new-password" />
        </Field>
        {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? "Creating account..." : "Sign up"}</button>
      </form>
      <p className="mt-5 text-sm text-slate-600">Already have an account? <Link className="font-semibold text-brand" to="/login">Log in</Link></p>
    </div>
  );
}

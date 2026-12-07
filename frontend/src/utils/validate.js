import { COURSE_FIELDS } from "../api/courseFields";

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export function validateLogin({ email, password }) {
  const e = {};
  if (!email.trim()) e.email = "Email is required.";
  else if (!isEmail(email.trim())) e.email = "Enter a valid email address.";
  if (!password) e.password = "Password is required.";
  return e;
}

export function validateRegister({ name, email, password, confirm }) {
  const e = validateLogin({ email, password });
  if (name.trim().length < 2) e.name = "Name must be at least 2 characters.";
  if (!e.password && password.length < 6) e.password = "Password must be at least 6 characters.";
  if (!e.password && confirm !== password) e.confirm = "Passwords do not match.";
  return e;
}

// Mirrors the rules in Course.java: title, category, duration, trainer required; fee >= 0; description <= 1000.
export function validateCourse(form) {
  const e = {};
  COURSE_FIELDS.forEach((f) => {
    const v = String(form[f.name] ?? "").trim();
    if (f.required && v === "") e[f.name] = `${f.label} is required.`;
  });
  if (!e.title && form.title.trim().length < 3) e.title = "Title must be at least 3 characters.";
  if (!e.fee && (isNaN(Number(form.fee)) || Number(form.fee) < 0)) e.fee = "Fee must be 0 or more.";
  if ((form.description ?? "").length > 1000) e.description = "Description can be at most 1000 characters.";
  return e;
}

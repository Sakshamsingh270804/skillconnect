import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { courseApi, errorMessage } from "../api/clients";
import { COURSE_FIELDS } from "../api/courseFields";
import { validateCourse } from "../utils/validate";
import { formatFee } from "../utils/format";
import { useToast } from "../context/Toast";
import Field, { inputClass } from "../components/Field";

const empty = Object.fromEntries(COURSE_FIELDS.map((f) => [f.name, ""]));

export default function AdminCourses() {
  const qc = useQueryClient();
  const toast = useToast();
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {id,...} = edit
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});

  const courses = useQuery({
    queryKey: ["courses", ""],
    queryFn: async () => (await courseApi.get("/courses")).data,
  });
  const list = courses.data ?? [];
  const stats = [
    ["Total courses", list.length],
    ["Categories", new Set(list.map((c) => c.category)).size],
    ["Trainers", new Set(list.map((c) => c.trainer)).size],
  ];

  const refresh = () => qc.invalidateQueries({ queryKey: ["courses"] });

  const save = useMutation({
    mutationFn: (body) =>
      editing?.id ? courseApi.put(`/courses/${editing.id}`, body) : courseApi.post("/courses", body),
    onSuccess: () => {
      toast.success(editing?.id ? "Course updated." : "Course added.");
      refresh();
      setEditing(null);
    },
  });

  const remove = useMutation({
    mutationFn: (id) => courseApi.delete(`/courses/${id}`),
    onSuccess: () => { toast.success("Course deleted."); refresh(); },
    onError: (e) => toast.error(errorMessage(e, "Could not delete the course.")),
  });

  const openForm = (course) => {
    save.reset();
    setErrors({});
    setEditing(course ?? {});
    setForm(course ? { ...empty, ...course } : empty);
  };

  const change = (name) => (e) => {
    setForm({ ...form, [name]: e.target.value });
    setErrors({ ...errors, [name]: undefined });
  };

  const submit = (e) => {
    e.preventDefault();
    const v = validateCourse(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    const body = { ...form };
    COURSE_FIELDS.forEach((f) => {
      body[f.name] = f.type === "number" ? Number(body[f.name]) : String(body[f.name] ?? "").trim();
    });
    save.mutate(body);
  };

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Admin dashboard</h1>
          <p className="mt-1 text-slate-600">Add, update and delete courses in the catalog.</p>
        </div>
        <button className="btn" onClick={() => openForm(null)}>Add course</button>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {stats.map(([label, value]) => (
          <div key={label} className="panel">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-1 text-3xl font-extrabold">{value}</p>
          </div>
        ))}
      </div>

      {editing && (
        <form onSubmit={submit} noValidate className="panel mb-6 space-y-4">
          <h2 className="text-lg font-bold">{editing.id ? "Edit course" : "New course"}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {COURSE_FIELDS.map((f) => (
              <Field
                key={f.name}
                id={f.name}
                label={f.label + (f.required ? " *" : "")}
                error={errors[f.name]}
                hint={f.name === "description" ? `${(form.description ?? "").length}/1000` : undefined}
                className={f.type === "textarea" ? "sm:col-span-2" : ""}
              >
                {f.type === "textarea" ? (
                  <textarea id={f.name} rows={4} className={inputClass(errors[f.name])} value={form[f.name] ?? ""} onChange={change(f.name)} />
                ) : (
                  <input id={f.name} type={f.type} step={f.type === "number" ? "any" : undefined} min={f.min}
                    placeholder={f.placeholder} className={inputClass(errors[f.name])} value={form[f.name] ?? ""} onChange={change(f.name)} />
                )}
              </Field>
            ))}
          </div>
          {save.error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{errorMessage(save.error)}</p>}
          <div className="flex gap-3">
            <button className="btn" disabled={save.isPending}>{save.isPending ? "Saving..." : "Save course"}</button>
            <button type="button" className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}

      {courses.isLoading && <div className="skeleton h-40" />}
      {courses.error && <p className="text-red-700">{errorMessage(courses.error)}</p>}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 font-semibold">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Trainer</th>
              <th className="px-4 py-3">Duration</th>
              <th className="px-4 py-3">Fee</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.id} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-3 font-semibold">{c.title}</td>
                <td className="px-4 py-3">{c.category}</td>
                <td className="px-4 py-3">{c.trainer}</td>
                <td className="px-4 py-3">{c.duration}</td>
                <td className="px-4 py-3">{formatFee(c.fee)}</td>
                <td className="flex justify-end gap-2 px-4 py-3">
                  <button className="btn-ghost !py-1.5" onClick={() => openForm(c)}>Edit</button>
                  <button className="btn-danger" disabled={remove.isPending} onClick={() => window.confirm(`Delete "${c.title}"?`) && remove.mutate(c.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {courses.data && list.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-500">No courses yet. Add the first one.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { courseApi, errorMessage } from "../api/clients";
import { COURSE_FIELDS } from "../api/courseFields";

const empty = Object.fromEntries(COURSE_FIELDS.map((f) => [f.name, ""]));

export default function AdminCourses() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {id,...} = edit
  const [form, setForm] = useState(empty);

  const courses = useQuery({
    queryKey: ["courses", ""],
    queryFn: async () => (await courseApi.get("/courses")).data,
  });

  const refresh = () => qc.invalidateQueries({ queryKey: ["courses"] });

  const save = useMutation({
    mutationFn: (body) =>
      editing?.id ? courseApi.put(`/courses/${editing.id}`, body) : courseApi.post("/courses", body),
    onSuccess: () => { refresh(); setEditing(null); },
  });

  const remove = useMutation({
    mutationFn: (id) => courseApi.delete(`/courses/${id}`),
    onSuccess: refresh,
  });

  const openForm = (course) => {
    save.reset();
    setEditing(course ?? {});
    setForm(course ? { ...empty, ...course } : empty);
  };

  const submit = (e) => {
    e.preventDefault();
    const body = { ...form };
    COURSE_FIELDS.forEach((f) => {
      if (f.type === "number") body[f.name] = body[f.name] === "" ? null : Number(body[f.name]);
    });
    save.mutate(body);
  };

  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-extrabold tracking-tight">Manage courses</h1>
        <button className="btn" onClick={() => openForm(null)}>Add course</button>
      </div>

      {editing && (
        <form onSubmit={submit} className="panel mb-6 space-y-4">
          <h2 className="text-lg font-bold">{editing.id ? "Edit course" : "New course"}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {COURSE_FIELDS.map((f) => (
              <div key={f.name} className={f.type === "textarea" ? "sm:col-span-2" : ""}>
                <label className="label" htmlFor={f.name}>{f.label}</label>
                {f.type === "textarea" ? (
                  <textarea id={f.name} className="input" rows={4} value={form[f.name] ?? ""} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
                ) : (
                  <input id={f.name} className="input" type={f.type} step={f.type === "number" ? "any" : undefined} min={f.min}
                    required={f.required} placeholder={f.placeholder} value={form[f.name] ?? ""}
                    onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
                )}
              </div>
            ))}
          </div>
          {save.error && <p className="text-sm text-red-700">{errorMessage(save.error)}</p>}
          <div className="flex gap-3">
            <button className="btn" disabled={save.isPending}>{save.isPending ? "Saving..." : "Save course"}</button>
            <button type="button" className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}

      {courses.isLoading && <p className="text-slate-500">Loading...</p>}
      {courses.error && <p className="text-red-700">{errorMessage(courses.error)}</p>}
      {remove.error && <p className="mb-3 text-sm text-red-700">{errorMessage(remove.error)}</p>}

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
            {courses.data?.map((c) => (
              <tr key={c.id} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-3 font-semibold">{c.title}</td>
                <td className="px-4 py-3">{c.category}</td>
                <td className="px-4 py-3">{c.trainer}</td>
                <td className="px-4 py-3">{c.duration}</td>
                <td className="px-4 py-3">{c.fee}</td>
                <td className="flex justify-end gap-2 px-4 py-3">
                  <button className="btn-ghost !py-1.5" onClick={() => openForm(c)}>Edit</button>
                  <button className="btn-danger" onClick={() => window.confirm(`Delete "${c.title}"?`) && remove.mutate(c.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {courses.data?.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-500">No courses yet. Add the first one.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

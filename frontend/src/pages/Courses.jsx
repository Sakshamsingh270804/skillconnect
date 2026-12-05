import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { courseApi, errorMessage } from "../api/clients";
import CourseCard from "../components/CourseCard";

export default function Courses() {
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  // Wait 300ms after typing stops before calling the backend.
  useEffect(() => {
    const t = setTimeout(() => setSearch(text.trim()), 300);
    return () => clearTimeout(t);
  }, [text]);

  const { data: courses, isLoading, error } = useQuery({
    queryKey: ["courses", search],
    queryFn: async () =>
      (await courseApi.get("/courses", { params: search ? { search } : {} })).data,
  });

  // Full list (cached, shared with other pages) so the category dropdown always shows every category.
  const { data: all } = useQuery({
    queryKey: ["courses", ""],
    queryFn: async () => (await courseApi.get("/courses")).data,
  });
  const categories = [...new Set((all ?? []).map((c) => c.category).filter(Boolean))].sort();

  const shown = (courses ?? []).filter((c) => !category || c.category === category);

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Find a course</h1>
          <p className="mt-1 text-slate-600">Browse the catalog and enroll in what you want to learn.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <select className="input w-44" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
            <option value="">All categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input
            className="input w-56"
            type="search"
            placeholder="Search courses"
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label="Search courses"
          />
        </div>
      </div>

      {isLoading && <p className="text-slate-500">Loading courses...</p>}
      {error && <p className="text-red-700">{errorMessage(error, "Could not load courses. Is the Course Service running on port 8081?")}</p>}
      {courses && shown.length === 0 && (
        <p className="text-slate-600">
          {search || category ? "No courses match. Try a different search or category." : "No courses yet."}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((c) => <CourseCard key={c.id} course={c} />)}
      </div>
    </section>
  );
}

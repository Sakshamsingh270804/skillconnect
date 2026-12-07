import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { courseApi, errorMessage } from "../api/clients";
import CourseCard from "../components/CourseCard";

export default function Courses() {
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setSearch(text.trim()), 300);
    return () => clearTimeout(t);
  }, [text]);

  const { data: courses, isLoading, error } = useQuery({
    queryKey: ["courses", search],
    queryFn: async () => (await courseApi.get("/courses", { params: search ? { search } : {} })).data,
  });
  const { data: all } = useQuery({
    queryKey: ["courses", ""],
    queryFn: async () => (await courseApi.get("/courses")).data,
  });

  const categories = [...new Set((all ?? []).map((c) => c.category).filter(Boolean))].sort();
  const trainers = new Set((all ?? []).map((c) => c.trainer).filter(Boolean)).size;
  const shown = (courses ?? []).filter((c) => !category || c.category === category);

  return (
    <>
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Learn job-ready skills from working trainers
          </h1>
          <p className="mt-4 max-w-xl text-slate-300">
            Browse the catalog, enroll in one click, and keep every course you join in one place.
          </p>
          <input
            className="mt-8 w-full max-w-xl rounded-md border border-white/20 bg-white/10 px-4 py-3 text-white placeholder:text-slate-400 focus:outline-2 focus:outline-teal-400"
            type="search"
            placeholder="Search by title, trainer or topic"
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label="Search courses"
          />
          {all && (
            <p className="mt-5 text-sm text-slate-400">
              {all.length} {all.length === 1 ? "course" : "courses"} in {categories.length} {categories.length === 1 ? "category" : "categories"}, taught by {trainers} {trainers === 1 ? "trainer" : "trainers"}
            </p>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8">
        {categories.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            <button className={`chip ${!category ? "chip-on" : ""}`} onClick={() => setCategory("")}>All</button>
            {categories.map((c) => (
              <button key={c} className={`chip ${category === c ? "chip-on" : ""}`} onClick={() => setCategory(c)}>
                {c}
              </button>
            ))}
          </div>
        )}

        {error && <p className="text-red-700">{errorMessage(error, "Could not load courses. Is the Course Service running on port 8081?")}</p>}
        {courses && shown.length === 0 && (
          <p className="text-slate-600">{search || category ? "No courses match. Try a different search or category." : "No courses yet."}</p>
        )}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading && Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton" />)}
          {shown.map((c) => <CourseCard key={c.id} course={c} />)}
        </div>
      </div>
    </>
  );
}

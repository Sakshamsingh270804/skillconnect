import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { formatDate } from "../utils/format";
import { courseApi, enrollApi, errorMessage } from "../api/clients";

export default function MyEnrollments() {
  const enrollments = useQuery({
    queryKey: ["enrollments"],
    queryFn: async () => (await enrollApi.get("/enrollments/my")).data,
  });

  // Fallback only: used if an enrollment row has no courseTitle saved.
  const courses = useQuery({
    queryKey: ["courses", ""],
    queryFn: async () => (await courseApi.get("/courses")).data,
  });
  const byId = Object.fromEntries((courses.data ?? []).map((c) => [c.id, c]));

  return (
    <section>
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight">My enrollments</h1>
      {enrollments.isLoading && <p className="text-slate-500">Loading...</p>}
      {enrollments.error && <p className="text-red-700">{errorMessage(enrollments.error)}</p>}
      {enrollments.data?.length === 0 && (
        <p className="text-slate-600">You have not enrolled in any course yet. <Link className="font-semibold text-brand" to="/">Browse courses</Link></p>
      )}
      <ul className="space-y-3">
        {enrollments.data?.map((e) => {
          const c = byId[e.courseId];
          const title = e.courseTitle ?? c?.title ?? `Course #${e.courseId}`;
          return (
            <li key={e.id} className="panel flex items-center justify-between gap-4">
              <div>
                <Link to={`/courses/${e.courseId}`} className="font-bold hover:text-brand">{title}</Link>
                {e.enrollmentDate && (
                  <p className="text-sm text-slate-500">Enrolled on {formatDate(e.enrollmentDate)}</p>
                )}
              </div>
              {e.status && <span className="rounded-md bg-teal-50 px-2.5 py-1 text-xs font-semibold text-brand">{e.status}</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

import { Link, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { courseApi, enrollApi, errorMessage } from "../api/clients";
import { useAuth } from "../context/AuthContext";

export default function CourseDetail() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const qc = useQueryClient();
  const canEnroll = user && !isAdmin;

  const course = useQuery({
    queryKey: ["course", id],
    queryFn: async () => (await courseApi.get(`/courses/${id}`)).data,
  });

  const enrolled = useQuery({
    queryKey: ["enrolled", id],
    enabled: !!canEnroll,
    queryFn: async () => {
      const { data } = await enrollApi.get(`/enrollments/check/${id}`);
      // ASSUMPTION: returns `true` or { enrolled: true }
      return typeof data === "boolean" ? data : !!data.enrolled;
    },
  });

  const enroll = useMutation({
    mutationFn: () => enrollApi.post("/enrollments", { courseId: Number(id) }),
    onSuccess: () => {
      qc.setQueryData(["enrolled", id], true);
      qc.invalidateQueries({ queryKey: ["enrollments"] });
    },
  });

  if (course.isLoading) return <p className="text-slate-500">Loading course...</p>;
  if (course.error) return <p className="text-red-700">{errorMessage(course.error, "Course not found.")}</p>;
  const c = course.data;

  return (
    <article className="panel mx-auto max-w-3xl">
      <Link to="/" className="text-sm font-semibold text-brand">Back to courses</Link>
      {c.category && <p className="mt-3 text-sm font-semibold text-brand">{c.category}</p>}
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{c.title}</h1>
      {c.trainer && <p className="mt-1 text-slate-500">Trainer: {c.trainer}</p>}
      <p className="mt-5 whitespace-pre-line text-slate-700">{c.description}</p>

      <dl className="mt-6 flex gap-8 text-sm">
        {c.duration && <div><dt className="text-slate-500">Duration</dt><dd className="font-semibold">{c.duration}</dd></div>}
        {c.fee != null && <div><dt className="text-slate-500">Fee</dt><dd className="font-bold text-amber-price">{Number(c.fee) === 0 ? "Free" : c.fee}</dd></div>}
      </dl>

      <div className="mt-8">
        {!user && <Link to="/login" state={{ from: `/courses/${id}` }} className="btn">Log in to enroll</Link>}
        {isAdmin && <p className="text-sm text-slate-500">Admins manage courses and cannot enroll.</p>}
        {canEnroll && (enrolled.data ? (
          <div className="flex items-center gap-4">
            <span className="rounded-md bg-teal-50 px-3 py-2 text-sm font-semibold text-brand">You are enrolled</span>
            <Link to="/my-enrollments" className="text-sm font-semibold text-brand underline">View my enrollments</Link>
          </div>
        ) : (
          <button className="btn" disabled={enroll.isPending || enrolled.isLoading} onClick={() => enroll.mutate()}>
            {enroll.isPending ? "Enrolling..." : "Enroll in this course"}
          </button>
        ))}
        {enroll.error && <p className="mt-3 text-sm text-red-700">{errorMessage(enroll.error)}</p>}
      </div>
    </article>
  );
}

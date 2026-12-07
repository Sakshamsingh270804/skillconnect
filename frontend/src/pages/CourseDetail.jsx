import { Link, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { courseApi, enrollApi, errorMessage } from "../api/clients";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/Toast";
import { categoryColor, formatFee, initials } from "../utils/format";

export default function CourseDetail() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const qc = useQueryClient();
  const toast = useToast();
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
      return typeof data === "boolean" ? data : !!data.enrolled;
    },
  });

  const enroll = useMutation({
    mutationFn: () => enrollApi.post("/enrollments", { courseId: Number(id) }),
    onSuccess: () => {
      qc.setQueryData(["enrolled", id], true);
      toast.success(`You are enrolled in ${course.data?.title ?? "the course"}.`);
      qc.invalidateQueries({ queryKey: ["enrollments"] });
    },
  });

  if (course.isLoading) return <div className="skeleton h-72" />;
  if (course.error) return <p className="text-red-700">{errorMessage(course.error, "Course not found.")}</p>;
  const c = course.data;

  return (
    <div>
      <Link to="/" className="text-sm font-semibold text-brand">Back to courses</Link>
      <div className="mt-4 grid gap-8 lg:grid-cols-3">
        <article className="lg:col-span-2">
          <p className="font-semibold" style={{ color: categoryColor(c.category) }}>{c.category}</p>
          <h1 className="mt-1 text-4xl font-extrabold leading-tight tracking-tight">{c.title}</h1>
          <div className="mt-4 flex items-center gap-3 text-slate-600">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-slate-200 text-sm font-bold text-ink">{initials(c.trainer)}</span>
            <span>Taught by <strong className="text-ink">{c.trainer}</strong></span>
          </div>
          <h2 className="mt-8 text-lg font-bold">About this course</h2>
          <p className="mt-2 max-w-prose whitespace-pre-line leading-relaxed text-slate-700">{c.description || "No description yet."}</p>
        </article>

        <aside className="panel h-fit lg:sticky lg:top-24">
          <p className="text-3xl font-extrabold">{formatFee(c.fee)}</p>
          <p className="mt-1 text-sm text-slate-500">Duration: {c.duration}</p>
          <div className="mt-6">
            {!user && <Link to="/login" state={{ from: `/courses/${id}` }} className="btn w-full">Log in to enroll</Link>}
            {isAdmin && <p className="text-sm text-slate-500">Admins manage courses and cannot enroll.</p>}
            {canEnroll && (enrolled.data ? (
              <div>
                <p className="rounded-md bg-teal-50 px-3 py-2 text-center text-sm font-semibold text-brand">You are enrolled</p>
                <Link to="/my-enrollments" className="mt-3 block text-center text-sm font-semibold text-brand underline">View my enrollments</Link>
              </div>
            ) : (
              <button className="btn w-full" disabled={enroll.isPending || enrolled.isLoading} onClick={() => enroll.mutate()}>
                {enroll.isPending ? "Enrolling..." : "Enroll in this course"}
              </button>
            ))}
            {enroll.error && <p className="mt-3 text-sm text-red-700">{errorMessage(enroll.error)}</p>}
          </div>
        </aside>
      </div>
    </div>
  );
}

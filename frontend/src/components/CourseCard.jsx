import { Link } from "react-router-dom";

export default function CourseCard({ course }) {
  return (
    <Link
      to={`/courses/${course.id}`}
      className="panel flex flex-col gap-2 transition-colors hover:border-brand"
    >
      {course.category && <p className="text-xs font-semibold text-brand">{course.category}</p>}
      <h3 className="text-base font-bold">{course.title}</h3>
      {course.trainer && <p className="text-sm text-slate-500">{course.trainer}</p>}
      <p className="line-clamp-3 text-sm text-slate-600">{course.description}</p>
      <div className="mt-auto flex items-center justify-between pt-3 text-sm">
        <span className="text-slate-500">{course.duration}</span>
        {course.fee != null && (
          <span className="font-bold text-amber-price">
            {Number(course.fee) === 0 ? "Free" : course.fee}
          </span>
        )}
      </div>
    </Link>
  );
}

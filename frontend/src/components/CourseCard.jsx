import { Link } from "react-router-dom";
import { categoryColor, formatFee, initials } from "../utils/format";

export default function CourseCard({ course: c }) {
  const color = categoryColor(c.category);
  return (
    <Link
      to={`/courses/${c.id}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition hover:border-slate-400 hover:shadow-md"
    >
      <div className="h-1.5" style={{ background: color }} />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <p className="text-sm font-semibold" style={{ color }}>{c.category}</p>
        <h3 className="text-lg font-bold leading-snug group-hover:text-brand">{c.title}</h3>
        <p className="line-clamp-2 text-sm text-slate-600">{c.description}</p>
        <div className="mt-auto flex items-center gap-2 pt-2 text-sm text-slate-600">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-slate-100 text-xs font-bold text-ink">
            {initials(c.trainer)}
          </span>
          {c.trainer}
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="text-sm text-slate-500">{c.duration}</span>
          <span className="font-bold">{formatFee(c.fee)}</span>
        </div>
      </div>
    </Link>
  );
}

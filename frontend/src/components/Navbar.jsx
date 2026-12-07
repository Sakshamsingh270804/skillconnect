import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/Toast";
import { initials } from "../utils/format";

const link = ({ isActive }) =>
  `text-sm font-semibold ${isActive ? "text-brand" : "text-slate-600 hover:text-ink"}`;

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-ink">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-brand text-sm text-white">SC</span>
          SkillConnect
        </Link>
        <NavLink to="/" end className={link}>Courses</NavLink>
        {user && !isAdmin && <NavLink to="/my-enrollments" className={link}>My enrollments</NavLink>}
        {isAdmin && <NavLink to="/admin/courses" className={link}>Dashboard</NavLink>}

        <div className="ml-auto flex items-center gap-3">
          {user ? (
            <>
              <span className="hidden items-center gap-2 text-sm sm:flex">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-xs font-bold">
                  {initials(user.name || user.email)}
                </span>
                <span className="font-semibold">{user.name || user.email}</span>
                {isAdmin && <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">Admin</span>}
              </span>
              <button className="btn-ghost" onClick={() => { logout(); toast.success("You have been logged out."); navigate("/"); }}>Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">Log in</Link>
              <Link to="/register" className="btn">Sign up</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

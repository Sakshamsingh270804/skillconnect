import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const link = ({ isActive }) =>
  `text-sm font-semibold ${isActive ? "text-brand" : "text-slate-600 hover:text-ink"}`;

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
        <Link to="/" className="text-lg font-extrabold tracking-tight text-ink">
          SkillConnect
        </Link>
        <NavLink to="/" end className={link}>Courses</NavLink>
        {user && !isAdmin && <NavLink to="/my-enrollments" className={link}>My enrollments</NavLink>}
        {isAdmin && <NavLink to="/admin/courses" className={link}>Manage courses</NavLink>}

        <div className="ml-auto flex items-center gap-3">
          {user ? (
            <>
              <span className="hidden text-sm text-slate-500 sm:inline">{user.name || user.email}</span>
              <button className="btn-ghost" onClick={() => { logout(); navigate("/"); }}>Log out</button>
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

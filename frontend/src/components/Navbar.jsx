import { Link, NavLink } from "react-router-dom";

export function Navbar() {
  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-md text-sm font-medium ${
      isActive ? "bg-zinc-200" : "hover:bg-zinc-100"
    }`;
  return (
    <nav className="border-b bg-white">
      <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
        <Link to="/" className="font-semibold">
          Finance Tracker
        </Link>
        <div className="flex items-center gap-1">
          <NavLink to="/" className={linkClass} end>
            Dashboard
          </NavLink>
          <NavLink to="/upload" className={linkClass}>
            Upload
          </NavLink>
        </div>
      </div>
    </nav>
  );
}


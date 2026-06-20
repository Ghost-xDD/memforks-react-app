import { NavLink, Outlet } from "react-router-dom";
import "./Layout.css";

export default function Layout() {
  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <rect width="22" height="22" rx="5" fill="#111" />
              <circle cx="7.5" cy="7.5" r="2" fill="white" />
              <circle cx="14.5" cy="7.5" r="2" fill="white" />
              <path d="M7.5 9.5v3.5a3.5 3.5 0 0 0 7 0V9.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span>Acme</span>
          </div>
          <nav className="nav">
            <NavLink to="/auth" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
              Auth
            </NavLink>
            <NavLink to="/billing" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
              Billing
            </NavLink>
          </nav>
          <div className="header-right">
            <span className="branch-badge">feat/billing</span>
            <div className="avatar">B</div>
          </div>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}

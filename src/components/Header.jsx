import { Link, useLocation } from "react-router-dom";
import { useContext, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AppContext } from "../context/Context";
import Logo from "./Logo";

function Header() {
  const { user, logout } = useContext(AppContext);
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: "/cursos", label: "Cursos" },
    { to: "/nosotros", label: "Nosotros" },
    { to: "/requerimientos", label: "Requerimientos" },
    { to: "/contacto", label: "Contacto" },
    ...(user ? [
      { to: "/mis-cursos", label: "Mis Cursos" },
      { to: "/dashboard", label: "Mi Panel" },
    ] : []),
  ];

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + "/");

  return (
    <motion.header
      className="w-full sticky top-0 z-50 shadow-xl"
      style={{ background: "#1d3a7a" }}
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        <Logo onClick={() => setMobileOpen(false)} />

        <nav className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => (
              <motion.li key={item.to} whileHover={{ y: -1 }} transition={{ type: "spring", stiffness: 400 }}>
                <Link
                  to={item.to}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                    isActive(item.to)
                      ? "text-[#0b2061] bg-[#f5c800]"
                      : "text-blue-100 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {item.label}
                </Link>
              </motion.li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <AnimatePresence mode="wait">
            {user ? (
              <motion.div key="logged" className="flex items-center gap-3"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-white text-xs font-semibold">{user.name || "Estudiante"}</span>
                  <span className="text-blue-300 text-[10px]">{user.email}</span>
                </div>
                {user.isAdmin && (
                  <Link to="/admin" className="text-xs px-3 py-1.5 rounded-md font-bold transition-colors"
                    style={{ background: "#f5c800", color: "#0b2061" }}>
                    Admin
                  </Link>
                )}
                <button onClick={logout} className="text-xs text-blue-300 hover:text-white transition-colors cursor-pointer">
                  Salir
                </button>
              </motion.div>
            ) : (
              <motion.div key="guest" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                <Link to="/login"
                  className="text-xs sm:text-sm font-bold px-4 py-2 sm:px-5 sm:py-2.5 rounded-full transition-all duration-200 shadow-lg whitespace-nowrap hover:scale-105 inline-block"
                  style={{ background: "#f5c800", color: "#0b2061" }}>
                  Iniciar sesión
                </Link>
              </motion.div>
            )}
          </AnimatePresence>

          <button className="lg:hidden text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menú">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div className="lg:hidden border-t overflow-hidden"
            style={{ borderColor: "rgba(245,200,0,0.3)", background: "#0b2061" }}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}>
            <ul className="px-6 py-4 flex flex-col gap-1">
              {navItems.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} onClick={() => setMobileOpen(false)}
                    className={`block px-4 py-3 rounded-lg text-sm font-semibold transition-all ${
                      isActive(item.to)
                        ? "text-[#0b2061] bg-[#f5c800]"
                        : "text-blue-100 hover:bg-white/10"
                    }`}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full h-[3px]" style={{ background: "linear-gradient(to right, #f5c800, #ffd700, #f5c800)" }} />
    </motion.header>
  );
}

export default Header;

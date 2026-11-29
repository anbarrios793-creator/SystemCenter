import { Link } from "react-router-dom";
import { motion } from "motion/react";
import Logo from "./Logo";

function Footer() {
  return (
    <footer className="relative pt-20 pb-8 overflow-hidden text-slate-300" style={{ background: "linear-gradient(180deg, #0b1e4d 0%, #06102b 100%)" }}>
      <div className="absolute top-0 left-0 w-full h-1" style={{ background: "linear-gradient(90deg, #1d3a7a, #f5c800, #1d3a7a)" }}></div>
      <div className="absolute top-20 left-10 w-64 h-64 bg-blue-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-20"></div>
      <div className="absolute bottom-20 right-10 w-64 h-64 bg-yellow-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-10"></div>

      <div className="relative max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8 mb-16">
        
        <motion.div className="lg:col-span-4"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} viewport={{ once: true }}>
          <Logo className="mb-6 transform scale-110 origin-left" />
          <p className="text-sm text-blue-200/70 leading-relaxed mb-6 pr-4">
            Instituto Nacional de Educación Técnica. Más de <strong className="text-white font-bold">40.000 estudiantes certificados</strong>. 
            Impulsando el futuro laboral a través de educación accesible y de calidad.
          </p>
          <div className="flex gap-3">
            {["FB", "IG", "YT", "IN"].map((label, i) => (
              <a key={i} href="#" className="w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold tracking-wider text-blue-200/70 hover:text-[#f5c800] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_20px_rgba(245,200,0,0.15)]"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
                {label}
              </a>
            ))}
          </div>
        </motion.div>

        <motion.div className="lg:col-span-2"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} viewport={{ once: true }}>
          <h4 className="text-white font-black text-sm tracking-widest uppercase mb-6 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ background: "#f5c800" }}></span>
            Plataforma
          </h4>
          <ul className="space-y-4 text-sm font-medium">
            <li><Link to="/cursos" className="text-blue-200/60 hover:text-white hover:translate-x-1 inline-block transition-all">Catálogo de Cursos</Link></li>
            <li><Link to="/mis-cursos" className="text-blue-200/60 hover:text-white hover:translate-x-1 inline-block transition-all">Mis Cursos</Link></li>
            <li><Link to="/dashboard" className="text-blue-200/60 hover:text-white hover:translate-x-1 inline-block transition-all">Panel de Estudiante</Link></li>
            <li>
              <Link to="/" onClick={() => setTimeout(() => document.getElementById('como-funciona')?.scrollIntoView({ behavior: 'smooth' }), 150)} 
                className="text-blue-200/60 hover:text-white hover:translate-x-1 inline-block transition-all">
                ¿Cómo funciona?
              </Link>
            </li>
          </ul>
        </motion.div>

        <motion.div className="lg:col-span-2"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }} viewport={{ once: true }}>
          <h4 className="text-white font-black text-sm tracking-widest uppercase mb-6 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ background: "#f5c800" }}></span>
            Legal & Ayuda
          </h4>
          <ul className="space-y-4 text-sm font-medium mb-8">
            <li><Link to="/verificar" className="text-blue-200/60 hover:text-white hover:translate-x-1 inline-block transition-all">
              Validar Certificado
            </Link></li>
            <li><Link to="#" className="text-blue-200/60 hover:text-white hover:translate-x-1 inline-block transition-all">Términos de Servicio</Link></li>
            <li><Link to="#" className="text-blue-200/60 hover:text-white hover:translate-x-1 inline-block transition-all">Privacidad</Link></li>
          </ul>
        </motion.div>

        <motion.div className="lg:col-span-4"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }} viewport={{ once: true }}>
          <div className="p-6 rounded-2xl relative overflow-hidden" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#f5c800] rounded-full blur-[80px] opacity-10"></div>
            
            <h4 className="text-white font-black text-sm tracking-widest uppercase mb-6">Contáctanos</h4>
            <ul className="space-y-4 text-sm font-medium mb-6 relative z-10">
              <li className="flex items-start gap-3 text-blue-200/80">
                <span className="w-1.5 h-1.5 rounded-full bg-[#f5c800] mt-2 flex-shrink-0"></span>
                <span>+57 301 217 7020</span>
              </li>
              <li className="flex items-start gap-3 text-blue-200/80">
                <span className="w-1.5 h-1.5 rounded-full bg-[#f5c800] mt-2 flex-shrink-0"></span>
                <span className="truncate">jeiner.campo@gmail.com</span>
              </li>
              <li className="flex items-start gap-3 text-blue-200/80">
                <span className="w-1.5 h-1.5 rounded-full bg-[#f5c800] mt-2 flex-shrink-0"></span>
                <span className="leading-relaxed">Calle 16A #12-36 Barrio Loperena<br/>Valledupar, Cesar (Sede Principal)</span>
              </li>
            </ul>

            <Link to="/cursos" className="relative z-10 group flex items-center justify-center gap-2 w-full py-3.5 rounded-xl text-sm font-black transition-all duration-300 hover:shadow-[0_8px_20px_rgba(245,200,0,0.25)] hover:-translate-y-0.5"
              style={{ background: "linear-gradient(to right, #f5c800, #ffdf40)", color: "#0b1e4d" }}>
              Ver Catálogo Completo <span className="group-hover:translate-x-1 transition-transform">→</span>
            </Link>
          </div>
        </motion.div>
      </div>

      <div className="relative max-w-7xl mx-auto px-6 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-medium"
        style={{ borderTop: "1px solid rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.4)" }}>
        <div className="flex flex-col sm:flex-row items-center gap-2 text-center sm:text-left">
          <p>© {new Date().getFullYear()} System Center SAS. Todos los derechos reservados.</p>
          <span className="hidden sm:inline-block opacity-50">|</span>
          <p>Educación para el Trabajo y Desarrollo Humano.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <a href="https://www.systemcenter.edu.co" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
            Visitar portal oficial
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

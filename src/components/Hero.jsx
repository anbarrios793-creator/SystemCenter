import { Link } from "react-router-dom";
import { motion } from "motion/react";
import Logo from "./Logo";

const STATS = [
  { value: "+40.000", label: "Estudiantes certificados" },
  { value: "100%", label: "Cursos gratuitos" },
  { value: "8+", label: "Categorías disponibles" },
  { value: "$69.999", label: "Precio del certificado" },
];

function Hero() {
  return (
    <section className="w-full relative overflow-hidden" style={{ background: "linear-gradient(135deg, #0b1e4d 0%, #1d3a7a 55%, #0b2a5a 100%)", minHeight: "92vh", display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <motion.div
        className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(245,200,0,0.12) 0%, transparent 70%)" }}
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-20 -left-20 w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(245,200,0,0.08) 0%, transparent 70%)" }}
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      />

      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: "radial-gradient(rgba(245,200,0,0.07) 1px, transparent 1px)",
        backgroundSize: "32px 32px"
      }} />

      <div className="max-w-7xl mx-auto px-6 py-24 relative z-10 w-full">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <motion.span
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-6"
              style={{ background: "rgba(245,200,0,0.15)", color: "#f5c800", border: "1px solid rgba(245,200,0,0.35)" }}
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              Educación & Cultura · Valledupar
            </motion.span>

            <motion.h1
              className="text-5xl md:text-6xl font-black leading-tight mb-6"
              style={{ color: "#fff", fontFamily: "'Inter', sans-serif" }}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
            >
              Aprende, Crece y <br />
              <span style={{ color: "#f5c800" }}>Certifícate</span>{" "}
              con{" "}
              <span className="relative">
                System<span style={{ color: "#f5c800" }}>Center</span>
              </span>
            </motion.h1>

            <motion.p
              className="text-lg leading-relaxed mb-10"
              style={{ color: "#a8bef0" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25 }}
            >
              Accede a cursos cortos 100% gratuitos en tecnología, marketing, contabilidad y más.
              Obtén tu certificado oficial y llévalo siempre contigo.
            </motion.p>

            <motion.div
              className="flex flex-wrap gap-4"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.38 }}
            >
              <Link
                to="/cursos"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-black text-sm uppercase tracking-wider transition-all hover:scale-105 hover:shadow-2xl"
                style={{ background: "#f5c800", color: "#0b1e4d", boxShadow: "0 8px 32px rgba(245,200,0,0.4)" }}
              >
                Ver Cursos Gratuitos
              </Link>
              <Link
                to="/verificar"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-bold text-sm uppercase tracking-wider transition-all hover:scale-105"
                style={{ background: "rgba(255,255,255,0.1)", color: "#fff", border: "1.5px solid rgba(255,255,255,0.25)", backdropFilter: "blur(8px)" }}
              >
                Verificar Certificado
              </Link>
            </motion.div>
          </div>

          <motion.div
            className="hidden lg:block"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <div className="rounded-3xl p-8 relative overflow-hidden" style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", backdropFilter: "blur(16px)" }}>
              <Logo asLink={false} className="mb-8" />

              <div className="grid grid-cols-2 gap-4 mb-8">
                {STATS.map((s, i) => (
                  <motion.div
                    key={s.label}
                    className="rounded-2xl p-4 text-center"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + i * 0.07 }}
                  >
                    <p className="text-2xl font-black" style={{ color: "#f5c800" }}>{s.value}</p>
                    <p className="text-xs mt-1" style={{ color: "#a8bef0" }}>{s.label}</p>
                  </motion.div>
                ))}
              </div>

              <div className="rounded-2xl p-4 flex items-center gap-4" style={{ background: "rgba(245,200,0,0.1)", border: "1px dashed rgba(245,200,0,0.4)" }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm flex-shrink-0" style={{ background: "rgba(245,200,0,0.2)", color: "#f5c800" }}>
                  QR
                </div>
                <div>
                  <p className="text-white font-bold text-sm">Certificado Oficial</p>
                  <p className="text-xs" style={{ color: "#a8bef0" }}>Con código QR de verificación · Desde $69.999 COP</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          className="lg:hidden grid grid-cols-2 gap-3 mt-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {STATS.map((s) => (
            <div key={s.label} className="rounded-2xl p-4 text-center" style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)" }}>
              <p className="text-xl font-black" style={{ color: "#f5c800" }}>{s.value}</p>
              <p className="text-[11px] mt-1" style={{ color: "#a8bef0" }}>{s.label}</p>
            </div>
          ))}
        </motion.div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none" style={{ background: "linear-gradient(to bottom, transparent, #f8faff)" }} />
    </section>
  );
}

export default Hero;

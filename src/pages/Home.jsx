import { Link } from "react-router-dom";
import { motion } from "motion/react";
import Hero from "../components/Hero";
import { useContext } from "react";
import { AppContext } from "../context/Context";

const CAT_COLORS = {
  Marketing: "#e0540a", Contabilidad: "#0a7a4e", Tecnología: "#1564c0", Diseño: "#7b1fa2",
  HSEQ: "#c62828", Servicio: "#00838f", RRHH: "#e65100", Emprendimiento: "#37474f",
};

const HOW_IT_WORKS = [
  { step: "1", title: "Regístrate gratis", desc: "Crea tu cuenta en segundos. Sin tarjeta de crédito, sin compromisos." },
  { step: "2", title: "Estudia a tu ritmo", desc: "Accede a todos los módulos cuando quieras y desde cualquier dispositivo." },
  { step: "3", title: "Completa el 100%", desc: "Finaliza todos los módulos para habilitarte para el certificado." },
  { step: "4", title: "Obtén tu certificado", desc: "Paga solo $69.999 y descarga tu certificado oficial en PDF al instante." },
];

function Home() {
  const { courses } = useContext(AppContext);
  const FEATURED_COURSES = courses.slice(0, 4);

  return (
    <>
      <Hero />

      <section id="como-funciona" className="py-20 px-6" style={{ background: "#f0f4ff" }}>
        <div className="max-w-5xl mx-auto">
          <motion.div className="text-center mb-14"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <span className="inline-block text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4"
              style={{ background: "rgba(29,58,122,0.08)", color: "#1d3a7a", border: "1px solid rgba(29,58,122,0.2)" }}>
              Proceso Simple
            </span>
            <h2 className="text-3xl md:text-4xl font-black" style={{ color: "#1d3a7a" }}>¿Cómo funciona?</h2>
            <p className="text-slate-500 mt-3 max-w-xl mx-auto text-sm">De cero a certificado en 4 pasos. Sin complicaciones.</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS.map((item) => (
              <motion.div key={item.step} className="rounded-2xl p-6 text-center relative"
                style={{ background: "#fff", border: "1px solid #e8eef8", boxShadow: "0 4px 20px rgba(29,58,122,0.06)" }}
                initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ duration: 0.5 }} whileHover={{ y: -4, boxShadow: "0 12px 32px rgba(29,58,122,0.12)" }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-black mx-auto mb-4"
                  style={{ background: "#f5c800", color: "#0b1e4d" }}>{item.step}</div>
                <h3 className="font-bold text-sm mb-2" style={{ color: "#1d3a7a" }}>{item.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6" style={{ background: "#fff" }}>
        <div className="max-w-7xl mx-auto">
          <motion.div className="flex items-end justify-between mb-10"
            initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <div>
              <span className="inline-block text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-3"
                style={{ background: "rgba(245,200,0,0.15)", color: "#b08400", border: "1px solid rgba(245,200,0,0.4)" }}>
                100% Gratuito
              </span>
              <h2 className="text-3xl md:text-4xl font-black" style={{ color: "#1d3a7a" }}>Cursos Más Populares</h2>
            </div>
            <Link to="/cursos"
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-bold px-5 py-2.5 rounded-full transition-all hover:scale-105"
              style={{ background: "#1d3a7a", color: "#f5c800" }}>
              Ver todos →
            </Link>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto justify-center">
            {FEATURED_COURSES.map((curso, i) => {
              const nombre = curso.nombre || "Curso sin nombre";
              const categoria = curso.categoria || "General";
              const descripcion = curso.descripcion || "";
              const imagen = curso.imagen || "";
              const duracion = curso.duracion || "—";
              const nivel = curso.nivel || "—";
              const modulos = curso.modulos || [];
              
              return (
              <motion.div key={curso.id || curso.firestoreId || i} className="rounded-2xl overflow-hidden group"
                style={{ border: "1px solid #e8eef8", boxShadow: "0 4px 20px rgba(29,58,122,0.08)" }}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ duration: 0.5 }} whileHover={{ y: -4, boxShadow: "0 16px 40px rgba(29,58,122,0.16)" }}>
                <div className="relative h-40 overflow-hidden">
                  {imagen ? (
                    <img src={imagen} alt={nombre}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    <div className="w-full h-full bg-slate-200 flex items-center justify-center text-sm font-bold text-slate-500">System Center</div>
                  )}
                  <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(11,30,77,0.65) 0%, transparent 60%)" }} />
                  <span className="absolute top-3 left-3 text-[10px] font-black uppercase px-2 py-1 rounded-full"
                    style={{ background: "#f5c800", color: "#0b1e4d" }}>GRATIS</span>
                  <span className="absolute bottom-3 left-3 text-[10px] font-bold uppercase px-2 py-0.5 rounded"
                    style={{ background: CAT_COLORS[categoria] || "#1d3a7a", color: "#fff" }}>
                    {categoria}
                  </span>
                </div>
                <div className="p-5 bg-white">
                  <h3 className="font-bold text-sm leading-tight mb-1.5" style={{ color: "#1d3a7a" }}>{nombre}</h3>
                  <p className="text-xs text-slate-400 mb-4 line-clamp-2">{descripcion}</p>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-4">
                    <span>{duracion}</span>
                    <span>{modulos.length + " módulos"}</span>
                    <span>{nivel}</span>
                  </div>
                  <Link to={`/cursos/${curso.id}`}
                    className="block w-full text-center py-2.5 rounded-xl text-xs font-bold transition-all hover:opacity-90"
                    style={{ background: "#f5c800", color: "#0b1e4d" }}>
                    Ver curso →
                  </Link>
                </div>
              </motion.div>
            );
            })}
          </div>
          <div className="text-center mt-8 sm:hidden">
            <Link to="/cursos" className="inline-block px-8 py-3 rounded-full text-sm font-bold transition-all hover:scale-105"
              style={{ background: "#1d3a7a", color: "#f5c800" }}>
              Ver todos los cursos →
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12 px-6" style={{ background: "#f0f4ff", borderTop: "1px solid #e8eef8" }}>
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { n: "+40.000", l: "Estudiantes" },
            { n: "8+", l: "Categorías" },
            { n: "100%", l: "Cursos gratuitos" },
            { n: "$69.999", l: "Precio del certificado" },
          ].map((s, i) => (
            <motion.div key={s.l} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
              <p className="text-3xl font-black" style={{ color: "#1d3a7a" }}>{s.n}</p>
              <p className="text-xs text-slate-500 mt-1 font-medium">{s.l}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="py-20 px-6" style={{ background: "linear-gradient(135deg, #0b1e4d 0%, #1d3a7a 100%)" }}>
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-3xl font-black text-white mb-3">Tu Certificado, Tu Futuro</h2>
            <p className="text-blue-200 mb-8 max-w-xl mx-auto">
              Cursos 100% gratuitos. Solo pagas $69.999 cuando obtienes tu certificado oficial con código de verificación QR.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/cursos"
                className="inline-block px-8 py-4 rounded-full font-black text-sm uppercase tracking-wider transition-all hover:scale-105"
                style={{ background: "#f5c800", color: "#0b1e4d", boxShadow: "0 8px 24px rgba(245,200,0,0.4)" }}>
                Explorar Cursos Gratis
              </Link>
              <Link to="/verificar"
                className="inline-block px-8 py-4 rounded-full font-bold text-sm uppercase tracking-wider transition-all hover:scale-105"
                style={{ background: "rgba(255,255,255,0.1)", color: "#fff", border: "1.5px solid rgba(255,255,255,0.3)" }}>
                Verificar Certificado
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}

export default Home;

import { useContext, useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { AppContext } from "../../context/Context";
import { PRECIO_CERTIFICADO, formatCOP } from "../../utils/certificados";
import toast from "react-hot-toast";
import { descargarPDFCertificado } from "../../utils/pdfGenerator";
import { getUserCourses, getUserCertificates, enrollCourse as dbEnrollCourse } from "../../firebase/certificadosService";

const CategoryBadgeColor = {
  Marketing: "#e0540a",
  Contabilidad: "#0a7a4e",
  Tecnología: "#1564c0",
  Diseño: "#7b1fa2",
  HSEQ: "#c62828",
  Servicio: "#00838f",
  RRHH: "#e65100",
  Emprendimiento: "#37474f",
};

function CursoCard({ curso, enrollment, cert, onEnroll }) {
  const { user } = useContext(AppContext);
  const navigate = useNavigate();

  const nombre = curso.nombre || "Curso sin nombre";
  const categoria = curso.categoria || "General";
  const duracion = curso.duracion || "—";
  const nivel = curso.nivel || "—";
  const descripcion = curso.descripcion || "";
  const imagen = curso.imagen || "";
  const modulos = curso.modulos || [];

  const catColor = CategoryBadgeColor[categoria] || "#1d3a7a";

  const handleAction = async () => {
    if (cert) {
      toast.loading("Generando PDF...", { id: "pdf" });
      try {
        await descargarPDFCertificado(cert, curso);
        toast.success("Descarga completada", { id: "pdf" });
      } catch (e) {
        console.error(e);
        toast.error("Error al generar el PDF", { id: "pdf" });
      }
      return;
    }
    
    if (!user) {
      navigate("/login");
      return;
    }

    const targetId = curso.id || curso.firestoreId;
    if (!enrollment) { await onEnroll(targetId); }
    navigate(`/cursos/${targetId}`);
  };

  return (
    <motion.div
      className="rounded-2xl overflow-hidden flex flex-col group"
      style={{ background: "#fff", boxShadow: "0 4px 24px rgba(29,58,122,0.10)", border: "1px solid #e8eef8" }}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      viewport={{ once: true }}
      whileHover={{ y: -4, boxShadow: "0 12px 40px rgba(29,58,122,0.18)" }}
    >
      <div className="relative overflow-hidden h-44">
        {imagen ? (
          <img
            src={imagen}
            alt={nombre}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-slate-200 flex items-center justify-center text-sm font-bold text-slate-500">System Center</div>
        )}
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(11,30,77,0.7) 0%, transparent 60%)" }} />
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider"
          style={{ background: "#f5c800", color: "#0b1e4d" }}>
          GRATIS
        </span>
        {cert && (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider"
            style={{ background: "#10b981", color: "#fff" }}>
            ✓ Certificado
          </span>
        )}
        <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded text-[10px] font-bold uppercase"
          style={{ background: catColor, color: "#fff" }}>
          {categoria}
        </span>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center gap-3 mb-2 text-xs text-slate-400">
          <span>{duracion}</span>
          <span>·</span>
          <span>{modulos.length + " módulos"}</span>
          <span>·</span>
          <span>{nivel}</span>
        </div>

        <h3 className="font-bold text-base leading-tight mb-2" style={{ color: "#1d3a7a" }}>{nombre}</h3>
        <p className="text-xs text-slate-500 leading-relaxed flex-1 mb-4 line-clamp-2">{descripcion}</p>

        {enrollment && (
          <div className="mb-3">
            <div className="flex justify-between text-[10px] text-slate-400 mb-1">
              <span>Progreso</span>
              <span className="font-bold" style={{ color: "#1d3a7a" }}>{enrollment.progressPercentage}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full" style={{ background: "#e8eef8" }}>
              <div className="h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${enrollment.progressPercentage}%`, background: "linear-gradient(to right, #1d3a7a, #f5c800)" }} />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mb-4">
          {cert ? (
            <div className="w-full flex items-center justify-center p-2 rounded-lg bg-green-50 border border-green-200">
              <span className="font-bold text-green-600 text-xs tracking-wider uppercase">✓ Certificado Obtenido</span>
            </div>
          ) : (
            <>
              <div>
                <span className="text-xs text-slate-400">Certificado:</span>
                <span className="ml-1 font-black text-sm" style={{ color: "#1d3a7a" }}>{formatCOP(PRECIO_CERTIFICADO)}</span>
              </div>
              {enrollment?.status === "COMPLETED" && (
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold" style={{ background: "#fff3cd", color: "#856404" }}>
                  Listo para certificar
                </span>
              )}
            </>
          )}
        </div>

        <motion.button
          onClick={handleAction}
          className="w-full py-2.5 rounded-xl text-sm font-bold transition-all duration-200"
          style={{
            background: cert ? "#10b981" : enrollment ? "#1d3a7a" : "#f5c800",
            color: cert || enrollment ? "#fff" : "#0b1e4d",
          }}
          whileTap={{ scale: 0.97 }}
        >
          {cert ? "Ver Certificado" : enrollment ? `Continuar (${enrollment.progressPercentage}%)` : "Iniciar Curso →"}
        </motion.button>
      </div>
    </motion.div>
  );
}
export default function CursosPage() {
  const { courses, cursosLoading, user } = useContext(AppContext);
  const navigate = useNavigate();
  const [userEnrollments, setUserEnrollments] = useState([]);
  const [userCerts, setUserCerts] = useState([]);

  const loadUserData = useCallback(async () => {
    if (!user) return;
    try {
      const [coursesRes, certsRes] = await Promise.all([
        getUserCourses({ userId: user.email }),
        getUserCertificates({ userId: user.email })
      ]);
      setUserEnrollments(coursesRes.data.enrollments);
      setUserCerts(certsRes.data.certificates);
    } catch (e) {
      console.error(e);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) loadUserData();
    });
    return () => { cancelled = true; };
  }, [user, loadUserData]);

  const handleEnroll = async (courseId) => {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      await dbEnrollCourse({ userId: user.email, courseId });
      await loadUserData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div style={{ background: "#f0f4ff", minHeight: "100vh" }}>
      <section className="relative overflow-hidden py-20 px-6 text-white"
        style={{ background: "linear-gradient(135deg, #0b1e4d 0%, #1d3a7a 60%, #2a52a8 100%)" }}>
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, #f5c800, transparent)" }} />
        <div className="absolute -bottom-10 -left-10 w-60 h-60 rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, #f5c800, transparent)" }} />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.span
            className="inline-block text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4"
            style={{ background: "rgba(245,200,0,0.2)", color: "#f5c800", border: "1px solid rgba(245,200,0,0.4)" }}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Educación Gratuita · Solo pagas el certificado
          </motion.span>

          <motion.h1
            className="text-4xl md:text-5xl font-black mb-4 leading-tight"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            Cursos Cortos <span style={{ color: "#f5c800" }}>Gratuitos</span>
          </motion.h1>

          <motion.p
            className="text-blue-200 text-lg mb-8 max-w-2xl mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            Fórmate con calidad, incríbete 100% gratis y solo paga el certificado cuando lo necesites.
            +40.000 estudiantes ya lo hicieron.
          </motion.p>

          <motion.div
            className="flex flex-wrap justify-center gap-8"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            {[
              { n: "+40.000", l: "Estudiantes certificados" },
              { n: "100%", l: "Cursos gratuitos" },
              { n: `${formatCOP(PRECIO_CERTIFICADO)}`, l: "Costo del certificado" },
              { n: String(courses.length), l: "Cursos disponibles" },
            ].map((s) => (
              <div key={s.l} className="text-center">
                <div className="text-2xl font-black" style={{ color: "#f5c800" }}>{s.n}</div>
                <div className="text-xs text-blue-300 mt-0.5">{s.l}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-12">
        {cursosLoading ? (
          <div className="text-center py-20 text-slate-400">
            <div className="w-8 h-8 border-4 border-[#1d3a7a] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="font-semibold">Cargando cursos...</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            <p className="font-semibold text-lg mb-1">No hay cursos disponibles en este momento</p>
            <p className="text-sm text-slate-400">Vuelve a intentarlo más tarde o verifica la conexión con la base de datos.</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-slate-500 mb-6">{courses.length} curso{courses.length !== 1 ? "s" : ""} disponible{courses.length !== 1 ? "s" : ""}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto justify-center">
              {courses.map((curso, index) => {
                const cursoId = curso.id || curso.firestoreId;
                const enrollment = userEnrollments.find(e => e.courseId === cursoId);
                const cert = userCerts.find(c => c.courseId === cursoId);
                return (
                  <CursoCard
                    key={curso.firestoreId || curso.id || `curso-${index}`}
                    curso={curso}
                    enrollment={enrollment}
                    cert={cert}
                    onEnroll={handleEnroll}
                  />
                );
              })}
            </div>
          </>
        )}
      </section>

      <section className="py-16 px-6 text-center" style={{ background: "#1d3a7a" }}>
        <h2 className="text-2xl font-black text-white mb-2">
          ¿Listo para impulsar tu carrera?
        </h2>
        <p className="text-blue-200 mb-6">Inscríbete gratis hoy y obtén tu certificado cuando termines.</p>
        <Link to="/login"
          className="inline-block px-8 py-3 rounded-full font-bold text-sm transition-all hover:scale-105"
          style={{ background: "#f5c800", color: "#0b1e4d" }}>
          Crear cuenta gratis →
        </Link>
      </section>
    </div>
  );
}



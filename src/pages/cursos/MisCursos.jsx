import { useContext, useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { AppContext } from "../../context/Context";
import { formatCOP, PRECIO_CERTIFICADO } from "../../utils/certificados";
import { getUserCourses, getUserCertificates } from "../../firebase/certificadosService";
import { descargarPDFCertificado } from "../../utils/pdfGenerator";
import toast from "react-hot-toast";

export default function MisCursos() {
  const { user } = useContext(AppContext);
  const navigate = useNavigate();
  const [userCourses, setUserCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      const [coursesRes, certsRes] = await Promise.all([
        getUserCourses({ userId: user.email }),
        getUserCertificates({ userId: user.email })
      ]);

      const enrollments = coursesRes.data.enrollments;
      const certs = certsRes.data.certificates;

      const combined = enrollments.map(enroll => {
        const cert = certs.find(c => c.courseId === enroll.courseId);
        return {
          id: enroll.id || enroll.courseId,
          curso: enroll.course,
          estado: enroll.status === 'COMPLETED' ? 'completado' : 'en_progreso',
          porcentaje: enroll.progressPercentage,
          fechaFin: enroll.completedAt,
          certificado: cert || null
        };
      });

      setUserCourses(combined);
    } catch (e) {
      console.error("Error cargando Mis Cursos", e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) loadData();
    });
    return () => { cancelled = true; };
  }, [user, loadData]);

  const downloadCertPDF = async (cert, curso) => {
    toast.loading("Generando PDF...", { id: "pdf" });
    try {
      await descargarPDFCertificado(cert, curso);
      toast.success("Descarga completada", { id: "pdf" });
    } catch (e) {
      console.error(e);
      toast.error("Error al generar el PDF", { id: "pdf" });
    }
  };


  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-xl font-bold mb-4" style={{ color: "#1d3a7a" }}>Debes iniciar sesión</p>
          <Link to="/login" className="px-6 py-3 rounded-xl font-bold text-sm" style={{ background: "#f5c800", color: "#0b1e4d" }}>Iniciar sesión</Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return <div className="text-center py-32 font-bold text-xl" style={{ color: "#1d3a7a" }}>Cargando tus cursos...</div>;
  }

  const enProgreso = userCourses.filter((uc) => uc.estado === "en_progreso");
  const completados = userCourses.filter((uc) => uc.estado === "completado");

  return (
    <div style={{ background: "#f0f4ff", minHeight: "100vh" }}>
      <div className="py-12 px-6 text-white" style={{ background: "linear-gradient(135deg, #0b1e4d, #1d3a7a)" }}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black mb-2">Mis Cursos</h1>
            <p className="text-blue-200">Sigue aprendiendo y obtén tus certificados.</p>
          </div>
          <div className="flex gap-4">
            <div className="text-center px-6 py-3 rounded-xl" style={{ background: "rgba(255,255,255,0.1)" }}>
              <p className="text-3xl font-black" style={{ color: "#f5c800" }}>{enProgreso.length}</p>
              <p className="text-xs text-blue-200 uppercase tracking-wider mt-1">En Progreso</p>
            </div>
            <div className="text-center px-6 py-3 rounded-xl" style={{ background: "rgba(255,255,255,0.1)" }}>
              <p className="text-3xl font-black text-green-400">{completados.length}</p>
              <p className="text-xs text-blue-200 uppercase tracking-wider mt-1">Completados</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-10">
        {userCourses.length === 0 ? (
          <div className="text-center py-20 rounded-2xl" style={{ background: "#fff", border: "1px dashed #a8bef0" }}>
            <h2 className="text-xl font-bold mb-2" style={{ color: "#1d3a7a" }}>Aún no tienes cursos</h2>
            <p className="text-slate-500 mb-6">Explora nuestro catálogo y empieza a formarte gratis.</p>
            <Link to="/cursos" className="px-6 py-3 rounded-xl font-bold text-sm" style={{ background: "#1d3a7a", color: "#f5c800" }}>
              Ver Catálogo de Cursos
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-10">
            {enProgreso.length > 0 && (
              <section>
                <h2 className="text-xl font-black mb-6" style={{ color: "#1d3a7a" }}>En Progreso</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {enProgreso.map((uc) => (
                    <motion.div key={uc.id} className="rounded-2xl overflow-hidden flex flex-col"
                      style={{ background: "#fff", border: "1px solid #e8eef8", boxShadow: "0 4px 20px rgba(29,58,122,0.05)" }}
                      whileHover={{ y: -4, boxShadow: "0 10px 30px rgba(29,58,122,0.1)" }}>
                      <div className="h-32 relative overflow-hidden">
                        <img src={uc.curso.imagen} alt={uc.curso.nombre} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40" />
                        <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-white/20 text-white backdrop-blur-sm">
                          {uc.curso.categoria}
                        </span>
                      </div>
                      <div className="p-5 flex-1 flex flex-col">
                        <h3 className="font-bold text-sm leading-tight mb-4 flex-1" style={{ color: "#1d3a7a" }}>{uc.curso.nombre}</h3>
                        <div className="mb-4">
                          <div className="flex justify-between text-xs font-semibold mb-1" style={{ color: "#1d3a7a" }}>
                            <span>Progreso</span>
                            <span>{uc.porcentaje}%</span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-slate-100">
                            <div className="h-full rounded-full" style={{ width: `${uc.porcentaje}%`, background: "linear-gradient(to right, #1d3a7a, #f5c800)" }} />
                          </div>
                        </div>
                        <button onClick={() => navigate(`/cursos/${uc.curso.id}`)}
                          className="w-full py-2.5 rounded-xl font-bold text-sm transition-colors"
                          style={{ background: "#f0f4ff", color: "#1d3a7a" }}>
                          Continuar Curso →
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {completados.length > 0 && (
              <section>
                <h2 className="text-xl font-black mb-6 flex items-center gap-2" style={{ color: "#1d3a7a" }}>
                  <span>Completados</span> <span className="text-green-500 text-2xl">✓</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {completados.map((uc) => {
                    const hasCert = !!uc.certificado;

                    return (
                      <motion.div key={uc.id} className="rounded-2xl overflow-hidden flex flex-col"
                        style={{ background: "#fff", border: "1px solid #e8eef8", boxShadow: "0 4px 20px rgba(29,58,122,0.05)" }}>
                        <div className="p-5 flex-1 flex flex-col">
                          <div className="flex items-start justify-between mb-3">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase" style={{ background: "#f0f4ff", color: "#1d3a7a" }}>
                              {uc.curso.categoria}
                            </span>
                            {hasCert && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-green-100 text-green-700">
                                Certificado
                              </span>
                            )}
                          </div>
                          <h3 className="font-bold text-base leading-tight mb-2" style={{ color: "#1d3a7a" }}>{uc.curso.nombre}</h3>
                          <p className="text-xs text-slate-400 mb-6 flex-1">Finalizado el {new Date(uc.fechaFin).toLocaleDateString()}</p>
                          
                          {hasCert ? (
                            <div className="flex flex-col gap-2">
                              <p className="text-xs font-bold text-green-600 text-center mb-1">Certificado: {uc.certificado.certificateCode}</p>
                              <button onClick={() => downloadCertPDF(uc.certificado, uc.curso)}
                                className="w-full py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
                                style={{ background: "#1d3a7a", color: "#f5c800" }}>
                                Descargar PDF
                              </button>
                            </div>
                          ) : (
                            <button onClick={() => navigate(`/certificado/${uc.curso.id}`)}
                              className="w-full py-2.5 rounded-xl font-black text-sm"
                              style={{ background: "#f5c800", color: "#0b1e4d" }}>
                              Obtener Certificado ({formatCOP(PRECIO_CERTIFICADO)})
                            </button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}



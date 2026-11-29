import { useContext, useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { AppContext } from "../../context/Context";
import { PRECIO_CERTIFICADO, formatCOP } from "../../utils/certificados";
import toast from "react-hot-toast";
import { 
  getUserCourses, 
  getUserCertificates, 
  enrollCourse as dbEnrollCourse, 
  updateProgress, 
  completeCourse as dbCompleteCourse 
} from "../../firebase/certificadosService";
import { descargarPDFCertificado } from "../../utils/pdfGenerator";
import { getUserProfile, saveUserProfile } from "../../firebase/usersService";

const ExamenInteractivo = ({ examen, onAprobar }) => {
  const [respuestas, setRespuestas] = useState({});
  const [evaluado, setEvaluado] = useState(false);
  const [aprobado, setAprobado] = useState(false);

  if (!examen || examen.length === 0) {
    return (
      <div className="mt-6 text-center">
        <button onClick={onAprobar} className="px-6 py-3 bg-[#1d3a7a] text-[#f5c800] rounded-xl font-bold">
          ✓ Marcar como completado
        </button>
      </div>
    );
  }

  const handleSeleccionar = (pregIdx, opcIdx) => {
    if (evaluado && aprobado) return;
    setRespuestas({ ...respuestas, [pregIdx]: opcIdx });
  };

  const evaluar = () => {
    let correctas = 0;
    examen.forEach((preg, i) => {
      if (respuestas[i] === preg.respuestaCorrecta) correctas++;
    });

    setEvaluado(true);
    if (correctas === examen.length) {
      setAprobado(true);
      toast.success("¡Examen aprobado perfectamente!");
      setTimeout(() => onAprobar(), 1500);
    } else {
      setAprobado(false);
      toast.error(`Aprobaste ${correctas} de ${examen.length}. Intenta de nuevo.`);
    }
  };

  return (
    <div className="mt-8 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
      <h3 className="font-black text-lg mb-4 text-[#1d3a7a]">Examen del Módulo</h3>
      {examen.map((preg, idx) => (
        <div key={idx} className="mb-6">
          <p className="font-semibold text-sm mb-3">{idx + 1}. {preg.pregunta}</p>
          <div className="flex flex-col gap-2">
            {preg.opciones.map((opc, oIdx) => {
              const seleccionado = respuestas[idx] === oIdx;
              const mostrarExito = evaluado && seleccionado && oIdx === preg.respuestaCorrecta;
              const mostrarError = evaluado && seleccionado && oIdx !== preg.respuestaCorrecta;
              const correctoReal = evaluado && oIdx === preg.respuestaCorrecta;
              
              let bgClass = "bg-slate-50 border-slate-200 text-slate-700 hover:bg-blue-50";
              if (seleccionado && !evaluado) bgClass = "bg-blue-100 border-blue-400 text-blue-800";
              if (mostrarExito) bgClass = "bg-green-100 border-green-500 text-green-800";
              if (mostrarError) bgClass = "bg-red-100 border-red-500 text-red-800";
              if (!seleccionado && correctoReal) bgClass = "bg-green-50 border-green-300 text-green-700 border-dashed";

              return (
                <button key={oIdx} onClick={() => handleSeleccionar(idx, oIdx)}
                  className={`text-left px-4 py-3 rounded-xl border transition-all text-sm font-medium ${bgClass}`}>
                  {opc}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {!aprobado && (
        <button onClick={evaluar} disabled={Object.keys(respuestas).length < examen.length}
          className="w-full py-3 rounded-xl font-bold bg-[#f5c800] text-[#0b1e4d] disabled:opacity-50">
          Evaluar Respuestas
        </button>
      )}
      {evaluado && aprobado && (
        <p className="text-green-600 font-bold text-center">¡Aprobado! Guardando progreso...</p>
      )}
    </div>
  );
};

export default function CursoDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { courses, user, authLoading } = useContext(AppContext);

  const cursoId = id;
  const curso = courses.find((c) => String(c.id) === String(id));

  const [moduloAbierto, setModuloAbierto] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [cert, setCert] = useState(null);
  const [loading, setLoading] = useState(true);

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileData, setProfileData] = useState({
    nombres: "", apellidos: "", tipoDocumento: "Cédula de Ciudadanía", numeroDocumento: "",
    genero: "Masculino", fechaNacimiento: "", ciudad: "", direccion: "", telefono: ""
  });
  const [profileComplete, setProfileComplete] = useState(false);

  const loadUserData = useCallback(async () => {
    if (!user || !cursoId) return;
    try {
      const [resCursos, resCerts] = await Promise.all([
        getUserCourses({ userId: user.email }),
        getUserCertificates({ userId: user.email })
      ]);
      
      const enroll = resCursos?.data?.enrollments?.find(e => String(e.courseId) === String(cursoId)) || null;
      setEnrollment(enroll);

      const certificate = resCerts?.data?.certificates?.find(c => String(c.courseId) === String(cursoId)) || null;
      setCert(certificate);

      try {
        const profile = await getUserProfile(user.uid);
        if (profile && profile.nombres && profile.numeroDocumento && profile.telefono) {
          setProfileComplete(true);
          setProfileData(prev => ({ ...prev, ...profile }));
        } else {
          setProfileComplete(false);
          if (profile) setProfileData(prev => ({ ...prev, ...profile }));
          else setProfileData(prev => ({ ...prev, nombres: user.name || "", email: user.email }));
        }
      } catch (profileErr) {
        console.error("Error cargando perfil:", profileErr);
        setProfileComplete(false);
      }
    } catch (error) {
      console.error("Error cargando datos del curso:", error);
      setEnrollment(null);
      setCert(null);
    } finally {
      setLoading(false);
    }
  }, [user, cursoId]);

  useEffect(() => {
    if (authLoading || !user || !cursoId) return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) loadUserData();
    });
    return () => { cancelled = true; };
  }, [user, cursoId, authLoading, loadUserData]);

  if (!curso) {
    return (
      <div className="text-center py-32">
        <p className="text-2xl font-bold" style={{ color: "#1d3a7a" }}>Curso no encontrado</p>
        <Link to="/cursos" className="mt-4 inline-block" style={{ color: "#1d3a7a" }}>← Volver al catálogo</Link>
      </div>
    );
  }

  const handleEnroll = async () => {
    if (!profileComplete) {
      setShowProfileModal(true);
      return;
    }
    
    await procederInscripcion();
  };

  const procederInscripcion = async () => {
    toast.loading("Inscribiendo...", { id: "enroll" });
    try {
      const existingRes = await getUserCourses({ userId: user.email });
      const existingEnroll = existingRes.data.enrollments.find(e => String(e.courseId) === String(cursoId));
      
      if (existingEnroll) {
        setEnrollment(existingEnroll);
        toast.success("Ya estás inscrito en este curso.", { id: "enroll" });
        setShowProfileModal(false);
        return;
      }

      await dbEnrollCourse({ userId: user.email, courseId: cursoId });
      await loadUserData();
      toast.success("¡Inscrito al curso! Empieza a aprender.", { id: "enroll" });
      setShowProfileModal(false);
    } catch (e) {
      console.error("Error al inscribirse:", e);
      toast.error("Error al inscribirse. Intenta de nuevo.", { id: "enroll" });
    }
  };

  const handleSaveProfileAndEnroll = async (e) => {
    e.preventDefault();
    if (!profileData.nombres || !profileData.apellidos || !profileData.numeroDocumento || !profileData.telefono) {
      return toast.error("Por favor completa todos los campos obligatorios.");
    }
    
    setSavingProfile(true);
    toast.loading("Guardando perfil...", { id: "profile" });
    try {
      await saveUserProfile(user.uid, profileData);
      toast.success("Perfil guardado correctamente", { id: "profile" });
      setProfileComplete(true);
      if (!enrollment) {
        await procederInscripcion();
      } else {
        setShowProfileModal(false);
      }
    } catch (error) {
      console.error("Error guardando el perfil:", error);
      toast.error("Error guardando el perfil. Intenta de nuevo.", { id: "profile" });
    } finally {
      setSavingProfile(false);
    }
  };

  const modulos = curso?.modulos || [];

  const handleCompleteModule = async (idx) => {
    if (!enrollment) return;
    
    const totalModulos = modulos.length;
    const newProgress = Math.round(((idx + 1) / totalModulos) * 100);
    
    toast.loading("Guardando progreso...", { id: "progress" });
    try {
      if (newProgress >= 100) {
        await dbCompleteCourse({ userId: user.email, courseId: cursoId });
        await loadUserData();
        toast.success("¡Curso completado! Ya puedes obtener tu certificado.", { id: "progress" });
      } else {
        await updateProgress({ userId: user.email, courseId: cursoId, progress: newProgress });
        await loadUserData();
        toast.success("Módulo completado", { id: "progress" });
      }
    } catch {
      toast.error("Error al guardar", { id: "progress" });
    }
  };

  const certDisponible = enrollment?.status === "COMPLETED" && !cert;
  
  const downloadCertPDF = async (certificadoToDownload) => {
    toast.loading("Generando PDF...", { id: "pdf" });
    try {
      await descargarPDFCertificado(certificadoToDownload, curso);
      toast.success("Descarga completada", { id: "pdf" });
    } catch (e) {
      console.error(e);
      toast.error("Error al generar el PDF", { id: "pdf" });
    }
  };

  const progressPct = enrollment?.progressPercentage ?? 0;
  const modulosCompletados = enrollment ? Math.floor((progressPct / 100) * modulos.length) : 0;
  
  if (loading) {
    return <div className="text-center py-32 font-bold text-xl" style={{ color: "#1d3a7a" }}>Cargando información del curso...</div>;
  }

  return (
    <div style={{ background: "#f0f4ff", minHeight: "100vh" }}>
      <AnimatePresence mode="wait">
        {showProfileModal && (
          <motion.div key="profile-modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            style={{ background: "rgba(11, 30, 77, 0.92)", backdropFilter: "blur(6px)" }}>
            <motion.div key="profile-modal-content" initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl relative">

              {enrollment && (
                <button onClick={() => setShowProfileModal(false)} className="absolute top-6 right-6 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold transition-colors">
                  ✕
                </button>
              )}

              <div className="p-8 md:p-10">
                <div className="mb-8">
                  <div className="flex items-center gap-2 mb-4 px-3 py-2 rounded-xl text-xs font-bold" style={{ background: "#fff7e6", color: "#b45309", border: "1px solid #fde68a" }}>
                    Este paso es obligatorio para iniciar el curso
                  </div>
                  <h2 className="text-2xl font-black mb-2" style={{ color: "#1d3a7a" }}>
                    {enrollment ? "Completa tu perfil de estudiante" : "Regístrate para iniciar el curso"}
                  </h2>
                  <p className="text-slate-500 text-sm">
                    {enrollment
                      ? "Tus datos están incompletos. Debes completarlos para poder continuar con el curso y solicitar tu certificado."
                      : "Antes de inscribirte necesitamos tus datos personales. Aparecerán en tu certificado al finalizar el curso."}
                  </p>
                </div>

                <form onSubmit={handleSaveProfileAndEnroll} className="flex flex-col gap-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nombres *</label>
                      <input type="text" required value={profileData.nombres} onChange={e => setProfileData({...profileData, nombres: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm text-slate-900" placeholder="Ej: Juan Pablo" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Apellidos *</label>
                      <input type="text" required value={profileData.apellidos} onChange={e => setProfileData({...profileData, apellidos: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm text-slate-900" placeholder="Ej: Pérez Gómez" />
                    </div>
                    
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tipo de Documento *</label>
                      <select required value={profileData.tipoDocumento} onChange={e => setProfileData({...profileData, tipoDocumento: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm text-slate-700">
                        <option value="Tarjeta de Identidad">Tarjeta de Identidad</option>
                        <option value="Cédula de Ciudadanía">Cédula de Ciudadanía</option>
                        <option value="Cédula de Extranjería">Cédula de Extranjería</option>
                        <option value="Pasaporte">Pasaporte</option>
                      </select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Número de Documento *</label>
                      <input type="text" required value={profileData.numeroDocumento} onChange={e => setProfileData({...profileData, numeroDocumento: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm text-slate-900" placeholder="Sin puntos ni comas" />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Teléfono *</label>
                      <input type="tel" required value={profileData.telefono} onChange={e => setProfileData({...profileData, telefono: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm text-slate-900" placeholder="Ej: 300 123 4567" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Ciudad *</label>
                      <input type="text" required value={profileData.ciudad} onChange={e => setProfileData({...profileData, ciudad: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm text-slate-900" placeholder="Ej: Bogotá" />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Fecha de Nacimiento</label>
                      <input type="date" value={profileData.fechaNacimiento} onChange={e => setProfileData({...profileData, fechaNacimiento: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm text-slate-700" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Género *</label>
                      <select required value={profileData.genero} onChange={e => setProfileData({...profileData, genero: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm text-slate-700">
                        <option value="Masculino">Masculino</option>
                        <option value="Femenino">Femenino</option>
                        <option value="Otro">Otro</option>
                        <option value="Prefiero no decirlo">Prefiero no decirlo</option>
                      </select>
                    </div>

                    <div className="md:col-span-2 flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Dirección completa</label>
                      <input type="text" value={profileData.direccion} onChange={e => setProfileData({...profileData, direccion: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm text-slate-900" placeholder="Ej: Calle 123 # 45 - 67" />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
                    {enrollment && (
                      <button type="button" onClick={() => setShowProfileModal(false)}
                        className="px-6 py-3 rounded-xl font-bold text-sm text-slate-500 hover:bg-slate-100 transition-colors">
                        Cancelar
                      </button>
                    )}
                    <button type="submit" disabled={savingProfile}
                      className="px-8 py-3 rounded-xl font-black text-sm transition-all shadow-md disabled:opacity-50"
                      style={{ background: "#f5c800", color: "#0b1e4d" }}>
                      {savingProfile ? "Guardando..." : enrollment ? "Guardar Perfil" : "Guardar e Inscribirse al Curso"}
                    </button>
                  </div>
                </form>

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative h-72 md:h-80 overflow-hidden">
        <img src={curso.imagen} alt={curso.nombre} className="w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to right, rgba(11,30,77,0.95) 0%, rgba(29,58,122,0.7) 100%)" }} />
        <div className="absolute inset-0 flex flex-col justify-end p-8">
          <Link to="/cursos" className="text-blue-300 text-sm hover:text-white mb-4 w-fit">← Todos los cursos</Link>
          <span className="text-xs font-bold px-2 py-0.5 rounded mb-2 w-fit"
            style={{ background: "#f5c800", color: "#0b1e4d" }}>
            {curso.categoria}
          </span>
          <h1 className="text-2xl md:text-4xl font-black text-white leading-tight max-w-2xl">{curso.nombre}</h1>
          <div className="flex flex-wrap items-center gap-4 mt-3 text-blue-200 text-sm">
            <span>{curso.duracion || "N/A"}</span>
            <span>·</span>
            <span>{modulos.length} módulos</span>
            <span>·</span>
            <span>{curso.nivel}</span>
            {curso.modalidad && (
              <>
                <span>·</span>
                <span>{curso.modalidad}</span>
              </>
            )}
            <span className="font-bold" style={{ color: "#f5c800" }}>100% GRATIS</span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="rounded-2xl p-6" style={{ background: "#fff", border: "1px solid #e8eef8" }}>
            <h2 className="font-bold text-lg mb-3" style={{ color: "#1d3a7a" }}>Acerca del curso</h2>
            <p className="text-slate-600 leading-relaxed mb-6">{curso.descripcion}</p>

            {curso?.fichaTecnica && (
              <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                <h3 className="font-bold text-base mb-4" style={{ color: "#1d3a7a" }}>
                  Ficha Técnica
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Objetivos</span>
                    <p className="text-sm text-slate-700 leading-relaxed">{curso?.fichaTecnica?.objetivos}</p>
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Área de Formación</span>
                    <p className="text-sm text-slate-700 leading-relaxed">{curso?.fichaTecnica?.area}</p>
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Contenidos</span>
                    <p className="text-sm text-slate-700 leading-relaxed">{curso?.fichaTecnica?.contenidos}</p>
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Evaluación</span>
                    <p className="text-sm text-slate-700 leading-relaxed">{curso?.fichaTecnica?.evaluacion}</p>
                  </div>
                </div>
              </div>
            )}
          </div>



          {cert && (
            <div className="mb-6 p-4 rounded-xl flex items-start gap-4" style={{ background: "#f0fdf4", border: "1px solid #86efac" }}>
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-bold text-xl flex-shrink-0">✓</div>
              <div>
                <h3 className="text-green-800 font-bold text-lg mb-1">Curso Superado Exitosamente</h3>
                <p className="text-green-700 text-sm">Ya has obtenido tu certificado para este curso. El contenido sigue disponible para tu repaso, pero ya no necesitas realizar más evaluaciones.</p>
              </div>
            </div>
          )}

          <div className="rounded-2xl overflow-hidden" style={{ background: "#fff", border: "1px solid #e8eef8" }}>
            <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: "#e8eef8" }}>
              <h2 className="font-bold text-lg" style={{ color: "#1d3a7a" }}>Contenido del Curso</h2>
              {enrollment && (
                <span className="text-sm font-bold px-3 py-1 rounded-full" style={{ background: "#f0f4ff", color: "#1d3a7a" }}>
                  {modulosCompletados}/{modulos.length} completados
                </span>
              )}
            </div>

            {modulos.map((modulo, idx) => {
              const completado = idx < modulosCompletados;
              const abierto = moduloAbierto === idx;
              const bloqueado = !enrollment || !profileComplete || idx > modulosCompletados;

              return (
                <div key={idx} className="border-b last:border-b-0" style={{ borderColor: "#e8eef8" }}>
                  <button
                    className="w-full px-6 py-4 flex items-center gap-4 text-left transition-colors hover:bg-slate-50"
                    onClick={() => !bloqueado && setModuloAbierto(abierto ? null : idx)}
                    disabled={bloqueado}
                  >
                    <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold transition-all"
                      style={{
                        background: completado ? "#10b981" : bloqueado ? "#e8eef8" : "#f0f4ff",
                        color: completado ? "#fff" : bloqueado ? "#94a3b8" : "#1d3a7a",
                        border: `2px solid ${completado ? "#10b981" : "#e8eef8"}`,
                      }}>
                      {completado ? "✓" : idx + 1}
                    </div>

                    <div className="flex-1">
                      <p className={`font-semibold text-sm ${bloqueado ? "text-slate-400" : ""}`}
                        style={{ color: bloqueado ? undefined : "#1d3a7a" }}>
                        Módulo {idx + 1}: {modulo.titulo}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">{modulo.duracion}</p>
                    </div>

                    {!bloqueado && (
                      <span className="text-slate-400 text-lg">{abierto ? "▲" : "▼"}</span>
                    )}
                  </button>

                  <AnimatePresence mode="wait">
                    {abierto && !bloqueado && (
                      <motion.div
                        key={`modulo-content-${idx}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-5 pl-18" style={{ paddingLeft: "4.5rem" }}>
                          
                          {modulo.videoUrl && (
                            <div className="mb-6 rounded-xl overflow-hidden shadow-md bg-black" style={{ aspectRatio: "16/9" }}>
                              {modulo.videoUrl.includes("firebasestorage.googleapis.com") || modulo.videoUrl.endsWith(".mp4") ? (
                                <video 
                                  src={modulo.videoUrl} 
                                  controls 
                                  className="w-full h-full object-contain"
                                  controlsList="nodownload"
                                ></video>
                              ) : (
                                <iframe 
                                  src={modulo.videoUrl} 
                                  title="Video del módulo"
                                  className="w-full h-full"
                                  allowFullScreen
                                ></iframe>
                              )}
                            </div>
                          )}

                          <div className="prose prose-sm max-w-none text-slate-600 leading-relaxed mb-6">
                            {modulo.teoria ? (
                              <p className="whitespace-pre-wrap">{modulo.teoria}</p>
                            ) : (
                              <p>{modulo.descripcion}</p>
                            )}
                          </div>

                          {modulo.recursos && modulo.recursos.length > 0 && (
                            <div className="mb-6 p-4 rounded-xl bg-blue-50 border border-blue-100">
                              <h4 className="text-sm font-bold text-[#1d3a7a] mb-3">
                                Recursos del Módulo
                              </h4>
                              <div className="flex flex-col gap-2">
                                {modulo.recursos.map((recurso, rIdx) => (
                                  <a 
                                    key={rIdx} 
                                    href={recurso.url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-between p-3 rounded-lg bg-white border border-blue-100 hover:border-blue-300 transition-colors group"
                                  >
                                    <span className="text-sm font-semibold text-slate-700 truncate mr-4">
                                      {recurso.nombre}
                                    </span>
                                    <span className="text-xs font-bold px-3 py-1.5 rounded-lg bg-blue-100 text-blue-800 group-hover:bg-[#1d3a7a] group-hover:text-white transition-colors flex-shrink-0">
                                      Descargar
                                    </span>
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}

                          {!completado ? (
                            <ExamenInteractivo 
                              examen={modulo.examen} 
                              onAprobar={() => handleCompleteModule(idx)} 
                            />
                          ) : (
                            <div className="p-4 rounded-xl bg-green-50 border border-green-200 text-green-700 flex items-center justify-between">
                              <span className="font-bold text-sm flex items-center gap-2">
                                <span className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center text-white text-xs">✓</span>
                                Módulo superado y aprobado
                              </span>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-2xl p-6 sticky top-24" style={{ background: "#fff", border: "1px solid #e8eef8", boxShadow: "0 4px 24px rgba(29,58,122,0.08)" }}>
            {!enrollment ? (
              <>
                <div className="text-center mb-4">
                  <span className="text-4xl font-black" style={{ color: "#f5c800" }}>GRATIS</span>
                  <p className="text-xs text-slate-400 mt-1">Sin costo de acceso al contenido</p>
                </div>
                <div className="mb-4 px-3 py-2.5 rounded-xl text-xs text-slate-500" style={{ background: "#f0f4ff", border: "1px solid #e8eef8" }}>
                  <span className="font-bold text-[#1d3a7a]">Requisito:</span> Al inscribirte deberás completar tu perfil de estudiante (datos personales) para acceder al contenido.
                </div>
                <motion.button
                  onClick={() => {
                    if (!user) {
                      navigate(`/registro?cursoId=${cursoId}`);
                    } else {
                      handleEnroll();
                    }
                  }}
                  className="w-full py-4 rounded-xl font-black text-base mb-3 transition-all"
                  style={{ background: "#f5c800", color: "#0b1e4d" }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {user ? "Inscribirse al Curso" : "Regístrate para Inscribirte"}
                </motion.button>
                <p className="text-center text-xs text-slate-400">
                  Certificado disponible por <strong>{formatCOP(PRECIO_CERTIFICADO)}</strong> al terminar.
                </p>
              </>
            ) : (
              <>
                {!profileComplete && (
                  <div className="mb-5 bg-red-50 border border-red-200 rounded-xl p-4 text-center">
                    <p className="text-red-600 font-bold text-sm mb-2">¡Faltan datos de tu perfil!</p>
                    <p className="text-red-500 text-xs mb-3">Debes completar tu información para poder continuar con el curso.</p>
                    <button onClick={() => setShowProfileModal(true)} className="w-full py-2 bg-red-600 text-white rounded-lg font-bold text-sm">
                      Completar Perfil
                    </button>
                  </div>
                )}

                <div className="mb-5">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-semibold" style={{ color: "#1d3a7a" }}>Tu progreso</span>
                    <span className="font-black" style={{ color: "#1d3a7a" }}>{progressPct}%</span>
                  </div>
                  <div className="w-full h-3 rounded-full overflow-hidden" style={{ background: "#e8eef8" }}>
                    <motion.div
                      className="h-3 rounded-full"
                      style={{ background: "linear-gradient(to right, #1d3a7a, #f5c800)" }}
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPct}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5">
                    {modulosCompletados} de {modulos.length} módulos completados
                  </p>
                </div>

                {cert ? (
                  <div className="flex flex-col gap-2">
                    <div className="text-center py-3 rounded-xl mb-2"
                      style={{ background: "#f0fdf4", border: "1px solid #86efac" }}>
                      <p className="text-green-700 font-bold text-sm">Certificado obtenido</p>
                      <p className="text-green-600 text-xs mt-0.5">{cert.certificateCode}</p>
                    </div>
                    <button
                      onClick={() => downloadCertPDF(cert)}
                      className="w-full py-3 rounded-xl font-bold text-sm transition-all"
                      style={{ background: "#1d3a7a", color: "#f5c800" }}>
                      Descargar PDF
                    </button>
                    <Link to={`/verificar/${cert.certificateCode}`}
                      className="w-full py-3 rounded-xl font-bold text-sm text-center transition-all block"
                      style={{ background: "#f0f4ff", color: "#1d3a7a", border: "1px solid #e8eef8" }}>
                      Verificar certificado
                    </Link>
                  </div>
                ) : certDisponible ? (
                  <Link to={`/certificado/${cursoId}`}
                    className="block w-full py-4 rounded-xl font-black text-center text-base transition-all hover:scale-102"
                    style={{ background: "#f5c800", color: "#0b1e4d" }}>
                    Obtener Certificado — {formatCOP(PRECIO_CERTIFICADO)}
                  </Link>
                ) : (
                  <p className="text-center text-sm text-slate-400 py-3">
                    Completa todos los módulos para obtener tu certificado.
                  </p>
                )}
              </>
            )}

            <div className="mt-5 pt-4 border-t" style={{ borderColor: "#e8eef8" }}>
              <h3 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: "#1d3a7a" }}>Este curso incluye:</h3>
              <ul className="flex flex-col gap-2 text-xs text-slate-500">
                {["Videos explicativos", "Material teórico accesible", "Cuestionarios interactivos", "Ejercicios prácticos", "Certificado digital (pago)", "Verificación en línea"].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="text-[#1d3a7a] font-bold">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}



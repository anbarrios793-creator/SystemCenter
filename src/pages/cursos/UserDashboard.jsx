import { useContext, useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { AppContext } from "../../context/Context";
import { formatCOP } from "../../utils/certificados";
import { getUserCourses, getUserCertificates } from "../../firebase/certificadosService";
import { getUserProfile, saveUserProfile } from "../../firebase/usersService";
import { descargarPDFCertificado } from "../../utils/pdfGenerator";
import toast from "react-hot-toast";

export default function UserDashboard() {
  const { user } = useContext(AppContext);
  const navigate = useNavigate();
  const [userCourses, setUserCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("aprendizaje");
  const [profileData, setProfileData] = useState(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      const [coursesRes, certsRes, profileRes] = await Promise.all([
        getUserCourses({ userId: user.email }),
        getUserCertificates({ userId: user.email }),
        getUserProfile(user.uid)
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
          certificado: cert || null
        };
      });

      setUserCourses(combined);
      
      if (profileRes) {
        setProfileData(profileRes);
      } else {
        setProfileData({
          nombres: user.name || "",
          apellidos: "",
          tipoDocumento: "Cédula de Ciudadanía",
          numeroDocumento: "",
          telefono: "",
          ciudad: "",
          genero: "Masculino"
        });
      }
    } catch (e) {
      console.error("Error loading dashboard", e);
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

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    toast.loading("Guardando perfil...", { id: "profile" });
    try {
      await saveUserProfile(user.uid, profileData);
      setIsEditingProfile(false);
      toast.success("Perfil actualizado exitosamente", { id: "profile" });
    } catch (error) {
      console.error(error);
      toast.error("Error al guardar el perfil", { id: "profile" });
    } finally {
      setSavingProfile(false);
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
    return <div className="text-center py-32 font-bold text-xl" style={{ color: "#1d3a7a" }}>Cargando Dashboard...</div>;
  }

  const enProgreso = userCourses.filter(c => c.estado === "en_progreso").length;
  const completados = userCourses.filter(c => c.estado === "completado").length;
  const certificadosObtenidos = userCourses.filter(c => !!c.certificado).length;
  
  const misPagos = []; 

  return (
    <div style={{ background: "#f8faff", minHeight: "100vh" }}>
      <div className="pt-12 pb-24 px-6 text-white" style={{ background: "linear-gradient(135deg, #0b1e4d, #1d3a7a)" }}>
        <div className="max-w-6xl mx-auto flex items-center gap-6">
          <div className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-black"
            style={{ background: "#f5c800", color: "#0b1e4d", border: "4px solid rgba(255,255,255,0.2)" }}>
            {user.name ? user.name.charAt(0).toUpperCase() : "U"}
          </div>
          <div>
            <h1 className="text-3xl font-black mb-1">Hola, {profileData?.nombres || user.name || "Estudiante"}</h1>
            <p className="text-blue-200 text-sm">{user.email}</p>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-8 flex gap-4">
          <button onClick={() => setActiveTab("aprendizaje")} className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all shadow-sm ${activeTab === "aprendizaje" ? "bg-yellow-400 text-[#0b1e4d]" : "bg-white/10 hover:bg-white/20 text-white"}`}>Mi Aprendizaje</button>
          <button onClick={() => setActiveTab("perfil")} className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all shadow-sm ${activeTab === "perfil" ? "bg-yellow-400 text-[#0b1e4d]" : "bg-white/10 hover:bg-white/20 text-white"}`}>Mi Perfil</button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 -mt-14 pb-12">
        {activeTab === "aprendizaje" ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[
            { label: "Cursos en Progreso", value: enProgreso, color: "#1d3a7a", bg: "#fff" },
            { label: "Cursos Completados", value: completados, color: "#10b981", bg: "#fff" },
            { label: "Certificados Obtenidos", value: certificadosObtenidos, color: "#f5c800", bg: "#0b1e4d", textColor: "#fff" },
          ].map((stat, i) => (
            <motion.div key={i} className="rounded-2xl p-6 flex items-center justify-between"
              style={{ background: stat.bg, border: stat.bg === "#fff" ? "1px solid #e8eef8" : "none", boxShadow: "0 10px 30px rgba(29,58,122,0.08)" }}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: stat.textColor || "#64748b" }}>{stat.label}</p>
                <p className="text-4xl font-black" style={{ color: stat.color }}>{stat.value}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 flex flex-col gap-8">
            <div className="rounded-2xl p-8" style={{ background: "#fff", border: "1px solid #e8eef8" }}>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-black" style={{ color: "#1d3a7a" }}>Mis Certificados Recientes</h2>
                <Link to="/mis-cursos" className="text-sm font-semibold" style={{ color: "#1d3a7a" }}>Ver todos →</Link>
              </div>

              {certificadosObtenidos === 0 ? (
                <div className="text-center py-10 rounded-xl" style={{ background: "#f8faff", border: "1px dashed #a8bef0" }}>
                  <p className="text-slate-500 mb-4">Aún no has obtenido ningún certificado.</p>
                  <Link to="/cursos" className="px-5 py-2.5 rounded-lg font-bold text-sm" style={{ background: "#1d3a7a", color: "#f5c800" }}>Explorar Cursos</Link>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {userCourses.filter(c => !!c.certificado).slice(0, 3).map(uc => (
                    <div key={uc.id} className="flex items-center justify-between p-4 rounded-xl" style={{ border: "1px solid #e8eef8" }}>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center text-xs font-black text-[#1d3a7a]">PDF</div>
                        <div>
                          <p className="font-bold text-sm" style={{ color: "#1d3a7a" }}>{uc.curso.nombre}</p>
                          <p className="text-xs text-slate-400">Código: {uc.certificado.certificateCode}</p>
                        </div>
                      </div>
                      <button onClick={() => downloadCertPDF(uc.certificado, uc.curso)}
                        className="px-4 py-2 rounded-lg text-xs font-bold transition-colors"
                        style={{ background: "#f0f4ff", color: "#1d3a7a" }}>
                        Descargar
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl p-8" style={{ background: "#fff", border: "1px solid #e8eef8" }}>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-black" style={{ color: "#1d3a7a" }}>Continuar Aprendiendo</h2>
              </div>
              
              {enProgreso === 0 ? (
                <p className="text-sm text-slate-500">No tienes cursos en progreso actualmente.</p>
              ) : (
                <div className="flex flex-col gap-4">
                  {userCourses.filter(c => c.estado === "en_progreso").slice(0, 3).map(uc => (
                    <div key={uc.id} className="flex items-center gap-4 p-4 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors"
                      style={{ border: "1px solid #e8eef8" }} onClick={() => navigate(`/cursos/${uc.curso.id}`)}>
                      <img src={uc.curso.imagen} alt="" className="w-16 h-16 rounded-lg object-cover" />
                      <div className="flex-1">
                        <p className="font-bold text-sm mb-2" style={{ color: "#1d3a7a" }}>{uc.curso.nombre}</p>
                        <div className="w-full h-1.5 rounded-full bg-slate-100">
                          <div className="h-full rounded-full" style={{ width: `${uc.porcentaje}%`, background: "linear-gradient(to right, #1d3a7a, #f5c800)" }} />
                        </div>
                      </div>
                      <span className="text-slate-400">→</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="rounded-2xl p-6" style={{ background: "#fff", border: "1px solid #e8eef8" }}>
              <h2 className="text-base font-black mb-4" style={{ color: "#1d3a7a" }}>Historial de Pagos</h2>
              
              {misPagos.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">No hay pagos registrados.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {misPagos.map(p => (
                    <div key={p.id} className="p-3 rounded-lg flex justify-between items-center" style={{ background: "#f8faff", border: "1px solid #e8eef8" }}>
                      <div>
                        <p className="text-xs font-bold" style={{ color: "#1d3a7a" }}>{formatCOP(p.valor)}</p>
                        <p className="text-[10px] text-slate-400">{new Date(p.fecha).toLocaleDateString()}</p>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase ${
                        p.estado === 'APPROVED' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {p.estado === 'APPROVED' ? 'Exitoso' : 'Fallido'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl p-6 text-center" style={{ background: "linear-gradient(135deg, #1d3a7a, #0b2061)", color: "#fff" }}>
              <h3 className="font-bold mb-2 text-sm text-white">Certifícate hoy mismo</h3>
              <p className="text-xs text-blue-200 mb-4">Mejora tu hoja de vida con nuestros certificados oficiales.</p>
              <Link to="/cursos" className="inline-block w-full py-3 rounded-xl font-bold text-xs" style={{ background: "#f5c800", color: "#0b1e4d" }}>
                Ver Catálogo
              </Link>
            </div>
          </div>
        </div>
        </>
        ) : (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl p-8 max-w-3xl border border-[#e8eef8] shadow-sm">
            <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-6">
              <div>
                <h2 className="text-2xl font-black text-[#1d3a7a]">Información Personal</h2>
                <p className="text-slate-500 text-sm mt-1">Estos datos se usan para la generación de tus certificados.</p>
              </div>
              {!isEditingProfile && (
                <button onClick={() => setIsEditingProfile(true)} className="px-5 py-2.5 bg-yellow-400 text-[#0b1e4d] font-bold text-sm rounded-xl hover:scale-105 transition-all shadow-md">
                  Editar Datos
                </button>
              )}
            </div>

            {profileData && (
              <form onSubmit={handleSaveProfile} className="flex flex-col gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Nombres *</label>
                    <input type="text" value={profileData.nombres} onChange={(e) => setProfileData({...profileData, nombres: e.target.value})} required disabled={!isEditingProfile}
                      className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none transition-all text-sm text-slate-900 disabled:opacity-70 disabled:bg-slate-100" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Apellidos *</label>
                    <input type="text" value={profileData.apellidos} onChange={(e) => setProfileData({...profileData, apellidos: e.target.value})} required disabled={!isEditingProfile}
                      className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none transition-all text-sm text-slate-900 disabled:opacity-70 disabled:bg-slate-100" />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Tipo de Documento *</label>
                    <select value={profileData.tipoDocumento} onChange={(e) => setProfileData({...profileData, tipoDocumento: e.target.value})} required disabled={!isEditingProfile}
                      className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none transition-all text-sm text-slate-900 disabled:opacity-70 disabled:bg-slate-100">
                      <option value="Tarjeta de Identidad">Tarjeta de Identidad</option>
                      <option value="Cédula de Ciudadanía">Cédula de Ciudadanía</option>
                      <option value="Cédula de Extranjería">Cédula de Extranjería</option>
                      <option value="Pasaporte">Pasaporte</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Número de Documento *</label>
                    <input type="text" value={profileData.numeroDocumento} onChange={(e) => setProfileData({...profileData, numeroDocumento: e.target.value})} required disabled={!isEditingProfile}
                      className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none transition-all text-sm text-slate-900 disabled:opacity-70 disabled:bg-slate-100" />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Género</label>
                    <select value={profileData.genero || "Masculino"} onChange={(e) => setProfileData({...profileData, genero: e.target.value})} required disabled={!isEditingProfile}
                      className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none transition-all text-sm text-slate-900 disabled:opacity-70 disabled:bg-slate-100">
                      <option value="Masculino">Masculino</option>
                      <option value="Femenino">Femenino</option>
                      <option value="Otro">Otro</option>
                      <option value="Prefiero no decirlo">Prefiero no decirlo</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Teléfono *</label>
                    <input type="tel" value={profileData.telefono} onChange={(e) => setProfileData({...profileData, telefono: e.target.value})} required disabled={!isEditingProfile}
                      className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none transition-all text-sm text-slate-900 disabled:opacity-70 disabled:bg-slate-100" />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Ciudad *</label>
                    <input type="text" value={profileData.ciudad} onChange={(e) => setProfileData({...profileData, ciudad: e.target.value})} required disabled={!isEditingProfile}
                      className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none transition-all text-sm text-slate-900 disabled:opacity-70 disabled:bg-slate-100" />
                  </div>
                </div>

                {isEditingProfile && (
                  <div className="flex justify-end gap-3 mt-4 pt-6 border-t border-slate-100">
                    <button type="button" onClick={() => setIsEditingProfile(false)} disabled={savingProfile}
                      className="px-6 py-3 rounded-xl font-bold text-sm text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all">
                      Cancelar
                    </button>
                    <button type="submit" disabled={savingProfile}
                      className="px-8 py-3 rounded-xl font-bold text-sm bg-[#1d3a7a] text-white hover:bg-[#0b2061] transition-all shadow-md">
                      {savingProfile ? "Guardando..." : "Guardar Cambios"}
                    </button>
                  </div>
                )}
              </form>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}

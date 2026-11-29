import { useContext, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { AppContext } from "../context/Context";
import { LogoIcon } from "../components/Logo";
import { subirImagenCurso, subirVideoModulo, subirRecursoModulo } from "../firebase/storageService";
import { getAllPaymentsAdmin, getAllEnrollmentsAdmin } from "../firebase/certificadosService";
import { getAllUsers } from "../firebase/usersService";
import { getAllAdmins, addAdmin, removeAdmin } from "../firebase/adminsService";
import { formatCOP } from "../utils/certificados";

const cursoVacio = {
  nombre: "",
  descripcion: "",
  imagen: "",
  categoria: "Administración",
  duracion: "40 horas",
  modalidad: "E - learning",
  nivel: "Básico",
  fichaTecnica: {
    objetivos: "",
    area: "",
    contenidos: "Módulos teóricos y prácticos",
    evaluacion: "Cuestionarios interactivos",
  },
  modulos: [
    { 
      titulo: "", 
      descripcion: "", 
      duracion: "10 horas", 
      videoUrl: "", 
      teoria: "", 
      recursos: [],
      examen: [{ pregunta: "", opciones: ["", "", "", ""], respuestaCorrecta: 0 }] 
    },
  ],
};

const Input = ({ label, value, onChange, placeholder = "", type = "text", textarea = false }) => (
  <div className="flex flex-col gap-1">
    <label className="text-xs font-bold text-blue-300 uppercase tracking-wider">{label}</label>
    {textarea ? (
      <textarea value={value || ""} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={3}
        className="w-full px-4 py-3 rounded-xl text-sm text-white resize-none focus:outline-none focus:ring-1 focus:ring-yellow-400"
        style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)" }} />
    ) : (
      <input type={type} value={value || ""} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full px-4 py-3 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-yellow-400"
        style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)" }} />
    )}
  </div>
);

const Select = ({ label, value, onChange, options }) => (
  <div className="flex flex-col gap-1">
    <label className="text-xs font-bold text-blue-300 uppercase tracking-wider">{label}</label>
    <select value={value || ""} onChange={e => onChange(e.target.value)}
      className="w-full px-4 py-3 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-yellow-400"
      style={{ background: "#0b2061", border: "1px solid rgba(255,255,255,0.12)" }}>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);

const SUPER_ADMIN = "maestresjuan93@gmail.com";

export default function Admin() {
  const { user, logout, courses, setCourses, agregarCurso, editarCurso, borrarCurso } = useContext(AppContext);
  const navigate = useNavigate();

  const lista = courses || [];
  const [view, setView] = useState("dashboard");
  const [pagos, setPagos] = useState([]);
  const [estudiantes, setEstudiantes] = useState([]);
  const [adminsList, setAdminsList] = useState([]);
  const [nuevoAdminEmail, setNuevoAdminEmail] = useState("");
  const [reciboViendo, setReciboViendo] = useState(null);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(cursoVacio);
  const [confirmarEliminar, setConfirmarEliminar] = useState(null);
  const [guardado, setGuardado] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});

  const cargarEstudiantes = useCallback(async () => {
    try {
      const usersSnap = await getAllUsers();
      const enrollsRes = await getAllEnrollmentsAdmin();
      const allEnrolls = enrollsRes.data.enrollments;
      
      const merged = usersSnap.map(u => {
        const userEnrolls = allEnrolls.filter(e => e.userId === u.email);
        return { ...u, enrollments: userEnrolls };
      });
      setEstudiantes(merged);
    } catch (e) {
      console.error("Error al cargar estudiantes:", e);
    }
  }, []);

  const cargarPagos = useCallback(async () => {
    try {
      const res = await getAllPaymentsAdmin();
      setPagos(res.data.payments);
    } catch (e) {
      console.error("Error al cargar pagos:", e);
    }
  }, []);

  const cargarAdmins = useCallback(async () => {
    try {
      const res = await getAllAdmins();
      setAdminsList(res);
    } catch (e) {
      console.error("Error al cargar administradores:", e);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      if (view === "pagos" || view === "dashboard") cargarPagos();
      if (view === "estudiantes" || view === "dashboard") cargarEstudiantes();
      if (view === "admins") cargarAdmins();
    });
    return () => { cancelled = true; };
  }, [view, cargarPagos, cargarEstudiantes, cargarAdmins]);

  useEffect(() => {
    if (!user) {
      navigate("/login");
    } else if (!user.isAdmin) {
      navigate("/");
    }
  }, [user, navigate]);

  const handleAddAdmin = async (e) => {
    e.preventDefault();
    if (!nuevoAdminEmail.trim()) return alert("Ingresa un correo");
    try {
      await addAdmin(nuevoAdminEmail);
      setNuevoAdminEmail("");
      cargarAdmins();
    } catch {
      alert("Error al agregar administrador");
    }
  };

  const handleRemoveAdmin = async (emailToRemove) => {
    if (emailToRemove === user.email) {
      return alert("Por seguridad, no puedes eliminar tu propia cuenta de administrador.");
    }
    if (confirm(`¿Estás seguro de quitar a ${emailToRemove} de los administradores?`)) {
      try {
        await removeAdmin(emailToRemove);
        cargarAdmins();
      } catch {
        alert("Error al eliminar administrador");
      }
    }
  };

  if (!user || !user.isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b1e4d] text-white flex-col gap-4">
        <div className="w-10 h-10 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
        <p className="font-bold text-sm text-blue-200 tracking-widest uppercase">Redirigiendo...</p>
      </div>
    );
  }

  const abrirNuevo = () => {
    setEditando(null);
    setForm(JSON.parse(JSON.stringify(cursoVacio)));
    setView("form");
  };

  const abrirEditar = (curso) => {
    setEditando(curso);
    
    const cursoClonado = JSON.parse(JSON.stringify(curso));
    
    const formSeguro = {
      ...cursoVacio,
      ...cursoClonado,
      fichaTecnica: {
        ...cursoVacio.fichaTecnica,
        ...(cursoClonado.fichaTecnica || {})
      },
      modulos: (cursoClonado.modulos && cursoClonado.modulos.length > 0 ? cursoClonado.modulos : cursoVacio.modulos).map(m => ({
        ...cursoVacio.modulos[0],
        ...m,
        recursos: m.recursos || [],
        examen: (m.examen || []).map(preg => ({
          ...cursoVacio.modulos[0].examen[0],
          ...preg,
          opciones: Array.isArray(preg.opciones) ? [
            preg.opciones[0] || "",
            preg.opciones[1] || "",
            preg.opciones[2] || "",
            preg.opciones[3] || ""
          ] : ["", "", "", ""]
        }))
      }))
    };

    setForm(formSeguro);
    setView("form");
  };

  const cancelar = () => {
    setView("cursos");
    setEditando(null);
    setForm(cursoVacio);
  };

  const guardar = async () => {
    if (!form.nombre.trim()) return alert("El nombre del curso es obligatorio.");
    setSaving(true);
    try {
      const rawDatosGuardar = { ...form };
      delete rawDatosGuardar.firestoreId;
      const datosGuardar = JSON.parse(JSON.stringify(rawDatosGuardar));

      if (editando) {
        if (editando.firestoreId && editarCurso) {
          await editarCurso(editando.firestoreId, datosGuardar);
        } else if (setCourses) {
          setCourses(lista.map(c => c.id === editando.id ? { ...datosGuardar, id: editando.id } : c));
        }
      } else {
        const nuevoId = lista.length > 0 ? Math.max(...lista.map(c => c.id || 0)) + 1 : 1;
        if (agregarCurso) {
          await agregarCurso({ ...datosGuardar, id: nuevoId });
        } else if (setCourses) {
          setCourses([...lista, { ...datosGuardar, id: nuevoId }]);
        }
      }
      setGuardado(true);
      setTimeout(() => setGuardado(false), 3000);
      cancelar();
    } catch (e) {
      console.error("Detalle del error al guardar:", e);
      alert(`Error al guardar: ${e.message || e}\n\nPor favor revisa la consola para más detalles.`);
    } finally {
      setSaving(false);
    }
  };

  const eliminar = async (firestoreId, id) => {
    try {
      if (firestoreId && borrarCurso) {
        await borrarCurso(firestoreId);
      } else if (setCourses) {
        setCourses(lista.filter(c => c.id !== id));
      }
    } catch (e) {
      alert("Error al eliminar: " + e.message);
    }
    setConfirmarEliminar(null);
  };

  const agregarModulo = () => setForm(f => ({ 
    ...f, 
    modulos: [...f.modulos, { titulo: "", descripcion: "", duracion: "10 horas", videoUrl: "", teoria: "", recursos: [], examen: [{ pregunta: "", opciones: ["", "", "", ""], respuestaCorrecta: 0 }] }] 
  }));
  const quitarModulo = (i) => setForm(f => ({ ...f, modulos: f.modulos.filter((_, idx) => idx !== i) }));
  const actualizarModulo = (i, campo, valor) => setForm(f => ({
    ...f,
    modulos: f.modulos.map((m, idx) => idx === i ? { ...m, [campo]: valor } : m),
  }));

  const actualizarPregunta = (moduloIdx, pregIdx, campo, valor) => {
    setForm(f => {
      const nuevosModulos = f.modulos.map((mod, mIdx) => {
        if (mIdx !== moduloIdx) return mod;
        const examen = mod.examen.map((preg, pIdx) => {
          if (pIdx !== pregIdx) return preg;
          if (campo.startsWith("opcion")) {
            const opIdx = parseInt(campo.replace("opcion", ""));
            const opciones = [...preg.opciones];
            opciones[opIdx] = valor;
            return { ...preg, opciones };
          }
          return { ...preg, [campo]: valor };
        });
        return { ...mod, examen };
      });
      return { ...f, modulos: nuevosModulos };
    });
  };

  const agregarPregunta = (moduloIdx) => {
    setForm(f => {
      const nuevosModulos = f.modulos.map((mod, mIdx) => {
        if (mIdx !== moduloIdx) return mod;
        return { ...mod, examen: [...mod.examen, { pregunta: "", opciones: ["", "", "", ""], respuestaCorrecta: 0 }] };
      });
      return { ...f, modulos: nuevosModulos };
    });
  };

  const quitarPregunta = (moduloIdx, pregIdx) => {
    setForm(f => {
      const nuevosModulos = f.modulos.map((mod, mIdx) => {
        if (mIdx !== moduloIdx) return mod;
        return { ...mod, examen: mod.examen.filter((_, pIdx) => pIdx !== pregIdx) };
      });
      return { ...f, modulos: nuevosModulos };
    });
  };

  const quitarRecurso = (moduloIdx, recursoIdx) => {
    setForm(f => {
      const nuevosModulos = f.modulos.map((mod, mIdx) => {
        if (mIdx !== moduloIdx) return mod;
        return { ...mod, recursos: (mod.recursos || []).filter((_, rIdx) => rIdx !== recursoIdx) };
      });
      return { ...f, modulos: nuevosModulos };
    });
  };

  const handleSubirImagen = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const tempId = form.id || Date.now();
    try {
      const url = await subirImagenCurso(file, tempId, (progress) => {
        setUploadProgress(prev => ({ ...prev, imagen_curso: progress }));
      });
      setForm(f => ({ ...f, imagen: url }));
      setUploadProgress(prev => ({ ...prev, imagen_curso: null }));
    } catch (error) {
      alert("Error subiendo la imagen: " + error.message);
      setUploadProgress(prev => ({ ...prev, imagen_curso: null }));
    }
  };

  const handleSubirVideo = async (e, moduloIdx) => {
    const file = e.target.files[0];
    if (!file) return;
    const tempId = form.id || Date.now();
    try {
      const url = await subirVideoModulo(file, tempId, moduloIdx, (progress) => {
        setUploadProgress(prev => ({ ...prev, [`video_${moduloIdx}`]: progress }));
      });
      actualizarModulo(moduloIdx, "videoUrl", url);
      setUploadProgress(prev => ({ ...prev, [`video_${moduloIdx}`]: null }));
    } catch (error) {
      alert("Error subiendo el video: " + error.message);
      setUploadProgress(prev => ({ ...prev, [`video_${moduloIdx}`]: null }));
    }
  };

  const handleSubirRecurso = async (e, moduloIdx) => {
    const file = e.target.files[0];
    if (!file) return;
    const tempId = form.id || Date.now();
    try {
      const url = await subirRecursoModulo(file, tempId, moduloIdx, (progress) => {
        setUploadProgress(prev => ({ ...prev, [`recurso_${moduloIdx}`]: progress }));
      });
      setForm(f => {
        const nuevosModulos = f.modulos.map((mod, mIdx) => {
          if (mIdx !== moduloIdx) return mod;
          return { ...mod, recursos: [...(mod.recursos || []), { nombre: file.name, url }] };
        });
        return { ...f, modulos: nuevosModulos };
      });
      setUploadProgress(prev => ({ ...prev, [`recurso_${moduloIdx}`]: null }));
    } catch (error) {
      alert("Error subiendo el recurso: " + error.message);
      setUploadProgress(prev => ({ ...prev, [`recurso_${moduloIdx}`]: null }));
    }
  };

  return (
    <div className="min-h-screen" style={{ background: "#0b1e4d" }}>
      <div className="sticky top-0 z-50 px-4 md:px-8 py-3 md:py-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xl"
        style={{ background: "#0b2061", borderBottom: "2px solid rgba(245,200,0,0.3)" }}>
        <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start notranslate" translate="no">
          <div className="flex items-center gap-3">
            <LogoIcon className="w-8 h-8 flex-shrink-0" />
            <div>
              <p className="text-white font-black text-sm md:text-base">Panel Admin</p>
              <p className="text-blue-300 text-[10px] md:text-[11px] truncate max-w-[120px] sm:max-w-[200px]">{user.email}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 md:gap-3 w-full sm:w-auto justify-between sm:justify-end">
          {guardado && (
            <motion.span initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
              className="text-xs font-bold text-green-400 flex items-center gap-1 hidden sm:flex">
              ✓ Guardado
            </motion.span>
          )}
          <button onClick={() => navigate("/")}
            className="text-xs text-blue-300 hover:text-white transition-colors px-3 md:px-4 py-2 rounded-lg hover:bg-white/10 text-center flex-1 sm:flex-none">
            ← Ver sitio
          </button>
          <button onClick={logout}
            className="text-xs px-3 md:px-4 py-2 rounded-lg font-bold text-center flex-1 sm:flex-none"
            style={{ background: "rgba(239,68,68,0.15)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.3)" }}>
            Cerrar sesión
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-start" style={{ minHeight: "calc(100vh - 72px)" }}>
        <div className="w-full md:w-64 flex-shrink-0 md:min-h-[calc(100vh-72px)]" style={{ background: "rgba(0,0,0,0.2)", borderRight: "1px solid rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
          <div className="p-4 md:p-6 flex md:flex-col gap-2 overflow-x-auto md:overflow-visible sticky top-[72px] scrollbar-hide">
            <button onClick={() => setView("dashboard")} className={`whitespace-nowrap md:w-full text-left px-4 py-3 rounded-xl font-bold text-sm transition-all ${view === "dashboard" ? "bg-yellow-400 text-blue-900" : "text-blue-300 hover:bg-white/5"}`}>
              Dashboard
            </button>
            <button onClick={() => setView("cursos")} className={`whitespace-nowrap md:w-full text-left px-4 py-3 rounded-xl font-bold text-sm transition-all ${view === "cursos" || view === "form" ? "bg-yellow-400 text-blue-900" : "text-blue-300 hover:bg-white/5"}`}>
              Cursos
            </button>
            <button onClick={() => setView("estudiantes")} className={`whitespace-nowrap md:w-full text-left px-4 py-3 rounded-xl font-bold text-sm transition-all ${view === "estudiantes" ? "bg-yellow-400 text-blue-900" : "text-blue-300 hover:bg-white/5"}`}>
              Estudiantes
            </button>
            <button onClick={() => setView("pagos")} className={`whitespace-nowrap md:w-full text-left px-4 py-3 rounded-xl font-bold text-sm transition-all ${view === "pagos" ? "bg-yellow-400 text-blue-900" : "text-blue-300 hover:bg-white/5"}`}>
              Pagos
            </button>
            {user.email === SUPER_ADMIN && (
              <button onClick={() => setView("admins")} className={`whitespace-nowrap md:w-full text-left px-4 py-3 rounded-xl font-bold text-sm transition-all ${view === "admins" ? "bg-yellow-400 text-blue-900" : "text-blue-300 hover:bg-white/5"}`}>
                Admins
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 md:py-10 overflow-x-hidden">

          {view === "dashboard" && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <h1 className="text-2xl md:text-3xl font-black text-white mb-6 md:mb-8">Dashboard General</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {[
                  { label: "Estudiantes", value: estudiantes.length },
                  { label: "Cursos activos", value: lista.length },
                  { label: "Total Pagos", value: pagos.length },
                  { label: "Ingresos (COP)", value: formatCOP(pagos.filter(p => p.status === "APPROVED").reduce((a, b) => a + b.amount, 0) / 100) },
                ].map((s, i) => (
                  <div key={i} className="rounded-2xl p-5"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                    <p className="text-2xl font-black" style={{ color: "#f5c800" }}>{s.value}</p>
                    <p className="text-xs text-blue-300 mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

        {view === "cursos" && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-black text-white">Gestión de Cursos</h1>
                <p className="text-blue-300 text-sm mt-1">{lista.length} cursos en el catálogo</p>
              </div>
              <div className="flex gap-3">
                <button onClick={abrirNuevo}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105"
                  style={{ background: "#f5c800", color: "#0b1e4d" }}>
                  ＋ Agregar Curso
                </button>
              </div>
            </div>



            <div className="rounded-2xl overflow-hidden overflow-x-auto" style={{ border: "1px solid rgba(255,255,255,0.1)" }}>
              <table className="w-full">
                <thead>
                  <tr style={{ background: "rgba(255,255,255,0.06)" }}>
                    {["Curso", "Categoría", "Nivel", "Duración", "Módulos", "Acciones"].map(h => (
                      <th key={h} className="text-left px-5 py-4 text-xs font-black uppercase tracking-wider text-blue-300">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {lista.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-16 text-blue-300">
                        <p className="font-bold">No hay cursos. Agrega el primero.</p>
                      </td>
                    </tr>
                  ) : lista.map((c, i) => (
                    <tr key={c.id}
                      style={{ borderTop: "1px solid rgba(255,255,255,0.05)", background: i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.02)" }}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img src={c.imagen} alt="" className="w-12 h-12 rounded-xl object-cover" onError={e => e.target.style.display = "none"} />
                          <div>
                            <p className="text-white font-bold text-sm">{c.nombre}</p>
                            <p className="text-blue-400 text-xs line-clamp-1 max-w-xs">{c.descripcion?.slice(0, 60)}...</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-xs px-2 py-1 rounded-full font-bold"
                          style={{ background: "rgba(245,200,0,0.15)", color: "#f5c800" }}>
                          {c.categoria}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-blue-200 text-sm">{c.nivel}</td>
                      <td className="px-5 py-4 text-blue-200 text-sm">{c.duracion}</td>
                      <td className="px-5 py-4 text-blue-200 text-sm">{(c.modulos || []).length} módulos</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => abrirEditar(c)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all hover:scale-105"
                            style={{ background: "rgba(29,58,122,0.6)", color: "#93c5fd", border: "1px solid rgba(147,197,253,0.2)" }}>
                            Editar
                          </button>
                          <button onClick={() => setConfirmarEliminar(c)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all hover:scale-105"
                            style={{ background: "rgba(239,68,68,0.15)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.2)" }}>
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {view === "estudiantes" && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-black text-white">Directorio de Estudiantes</h1>
                <p className="text-blue-300 text-sm mt-1">{estudiantes.length} estudiantes registrados</p>
              </div>
              <button onClick={cargarEstudiantes} className="text-blue-300 text-sm hover:text-white flex items-center gap-2">
                Actualizar
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden overflow-x-auto" style={{ border: "1px solid rgba(255,255,255,0.1)" }}>
              <table className="w-full">
                <thead>
                  <tr style={{ background: "rgba(255,255,255,0.06)" }}>
                    {["Estudiante", "Documento", "Contacto", "Cursos Inscritos", "Registro"].map(h => (
                      <th key={h} className="text-left px-5 py-4 text-xs font-black uppercase tracking-wider text-blue-300">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {estudiantes.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-16 text-blue-300">
                        <p className="font-bold">No hay estudiantes registrados aún.</p>
                      </td>
                    </tr>
                  ) : estudiantes.map((e, i) => (
                    <tr key={e.uid} style={{ borderTop: "1px solid rgba(255,255,255,0.05)", background: i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.02)" }}>
                      <td className="px-5 py-4">
                        <p className="text-sm font-bold text-white">{e.nombres} {e.apellidos}</p>
                        <p className="text-xs text-blue-300">{e.email}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm text-blue-200">{e.numeroDocumento}</p>
                        <p className="text-[10px] text-slate-500 uppercase">{e.tipoDocumento}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm text-blue-200">{e.telefono}</p>
                        <p className="text-xs text-slate-500">{e.ciudad}</p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-2">
                          {e.enrollments && e.enrollments.length > 0 ? e.enrollments.map(en => (
                            <span key={en.id} className="text-[10px] px-2 py-1 rounded-full font-bold bg-yellow-400/20 text-yellow-400 border border-yellow-400/30 whitespace-nowrap">
                              {en.course?.nombre || `Curso ${en.courseId}`}
                            </span>
                          )) : (
                            <span className="text-[10px] text-slate-500 italic">Ningún curso</span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-blue-200">
                        {e.createdAt ? new Date(e.createdAt).toLocaleDateString() : "N/A"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {view === "pagos" && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-black text-white">Pagos y Recibos</h1>
                <p className="text-blue-300 text-sm mt-1">Historial de transacciones de certificados</p>
              </div>
              <button onClick={cargarPagos} className="text-blue-300 text-sm hover:text-white flex items-center gap-2">
                Actualizar
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden overflow-x-auto" style={{ border: "1px solid rgba(255,255,255,0.1)" }}>
              <table className="w-full">
                <thead>
                  <tr style={{ background: "rgba(255,255,255,0.06)" }}>
                    {["Fecha", "Ref / Wompi", "Estudiante", "Curso", "Monto", "Estado", "Recibo"].map(h => (
                      <th key={h} className="text-left px-5 py-4 text-xs font-black uppercase tracking-wider text-blue-300">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pagos.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-16 text-blue-300">
                        <p className="font-bold">No hay pagos registrados.</p>
                      </td>
                    </tr>
                  ) : pagos.map((p, i) => (
                    <tr key={p.id} style={{ borderTop: "1px solid rgba(255,255,255,0.05)", background: i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.02)" }}>
                      <td className="px-5 py-4 text-sm text-blue-200">
                        {new Date(p.createdAt).toLocaleDateString()} <br />
                        <span className="text-[10px] text-slate-500">{new Date(p.createdAt).toLocaleTimeString()}</span>
                      </td>
                      <td className="px-5 py-4 text-sm text-blue-200">
                        <span className="font-mono text-xs">{p.reference}</span><br />
                        {p.providerTransactionId && <span className="text-[10px] text-yellow-400">ID: {p.providerTransactionId}</span>}
                      </td>
                      <td className="px-5 py-4 text-sm text-white font-bold">
                        {p.studentName} <br />
                        <span className="text-xs text-blue-300 font-normal">{p.email}</span>
                      </td>
                      <td className="px-5 py-4 text-sm text-blue-200">{p.course?.nombre || "N/A"}</td>
                      <td className="px-5 py-4 text-sm font-bold text-yellow-400">{formatCOP(p.amount / 100)}</td>
                      <td className="px-5 py-4">
                        <span className={`text-[10px] px-2 py-1 rounded-full font-bold uppercase ${
                          p.status === "APPROVED" ? "bg-green-500/20 text-green-400" :
                          p.status === "PENDING" ? "bg-yellow-500/20 text-yellow-400" :
                          "bg-red-500/20 text-red-400"
                        }`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {p.status === "APPROVED" && (
                          <button onClick={() => setReciboViendo(p)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all hover:scale-105 bg-white/10 text-white border border-white/20">
                            Ver Recibo
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {view === "form" && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-2xl font-black text-white">
                  {editando ? `Editar: ${editando.nombre}` : "Nuevo Curso"}
                </h1>
                <p className="text-blue-300 text-sm mt-1">Completa los datos del curso</p>
              </div>
              <button onClick={cancelar}
                className="text-xs text-blue-300 hover:text-white px-4 py-2 rounded-lg hover:bg-white/10 transition-all">
                ← Cancelar
              </button>
            </div>

            <div className="flex flex-col gap-6">
              <div className="rounded-2xl p-6" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <h2 className="text-sm font-black text-yellow-400 uppercase tracking-widest mb-5">Información General</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Input label="Nombre del curso *" value={form.nombre} onChange={v => setForm(f => ({ ...f, nombre: v }))} placeholder="Ej: Administración de Empresas" />
                  </div>
                  <div className="md:col-span-2">
                    <Input label="Descripción" value={form.descripcion} onChange={v => setForm(f => ({ ...f, descripcion: v }))} placeholder="Descripción breve del curso..." textarea />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-xs font-bold text-blue-300 uppercase tracking-wider block mb-1">Imagen del curso</label>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-4">
                        <input type="file" accept="image/*" onChange={handleSubirImagen} className="text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-900 file:text-blue-300 hover:file:bg-blue-800" />
                        {uploadProgress.imagen_curso !== undefined && uploadProgress.imagen_curso !== null && (
                          <span className="text-xs text-yellow-400 font-bold">Subiendo: {uploadProgress.imagen_curso}%</span>
                        )}
                      </div>
                      <Input label="O pega la URL de la imagen" value={form.imagen} onChange={v => setForm(f => ({ ...f, imagen: v }))} placeholder="https://..." />
                      {form.imagen && <img src={form.imagen} alt="" className="mt-2 h-24 rounded-xl object-cover" onError={e => e.target.style.display = "none"} />}
                    </div>
                  </div>
                  <Select label="Categoría" value={form.categoria} onChange={v => setForm(f => ({ ...f, categoria: v }))} options={["Administración", "Salud", "Tecnología", "Finanzas"]} />
                  <Select label="Nivel" value={form.nivel} onChange={v => setForm(f => ({ ...f, nivel: v }))} options={["Básico", "Intermedio", "Avanzado"]} />
                  <Input label="Duración" value={form.duracion} onChange={v => setForm(f => ({ ...f, duracion: v }))} placeholder="40 horas" />
                  <Input label="Modalidad" value={form.modalidad} onChange={v => setForm(f => ({ ...f, modalidad: v }))} placeholder="E - learning" />
                </div>
              </div>

              <div className="rounded-2xl p-6" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <h2 className="text-sm font-black text-yellow-400 uppercase tracking-widest mb-5">Ficha Técnica</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input label="Objetivos" value={form.fichaTecnica.objetivos} onChange={v => setForm(f => ({ ...f, fichaTecnica: { ...f.fichaTecnica, objetivos: v } }))} placeholder="Objetivo principal del curso..." textarea />
                  <Input label="Área de formación" value={form.fichaTecnica.area} onChange={v => setForm(f => ({ ...f, fichaTecnica: { ...f.fichaTecnica, area: v } }))} placeholder="Ej: Ciencias Económicas" />
                  <Input label="Contenidos" value={form.fichaTecnica.contenidos} onChange={v => setForm(f => ({ ...f, fichaTecnica: { ...f.fichaTecnica, contenidos: v } }))} placeholder="Módulos teóricos y prácticos" />
                  <Input label="Evaluación" value={form.fichaTecnica.evaluacion} onChange={v => setForm(f => ({ ...f, fichaTecnica: { ...f.fichaTecnica, evaluacion: v } }))} placeholder="Cuestionarios interactivos" />
                </div>
              </div>

              <div className="rounded-2xl p-6" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-sm font-black text-yellow-400 uppercase tracking-widest">Módulos del Curso</h2>
                  <button onClick={agregarModulo}
                    className="text-xs px-3 py-1.5 rounded-lg font-bold transition-all hover:scale-105"
                    style={{ background: "rgba(245,200,0,0.15)", color: "#f5c800", border: "1px solid rgba(245,200,0,0.3)" }}>
                    ＋ Agregar módulo
                  </button>
                </div>
                <div className="flex flex-col gap-4">
                  {form.modulos.map((m, i) => (
                    <div key={i} className="rounded-xl p-4 relative" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-black text-blue-300 uppercase">Módulo {i + 1}</span>
                        {form.modulos.length > 1 && (
                          <button onClick={() => quitarModulo(i)} className="text-red-400 hover:text-red-300 text-xs font-bold">✕ Quitar</button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                        <div className="md:col-span-2">
                          <Input label="Título" value={m.titulo} onChange={v => actualizarModulo(i, "titulo", v)} placeholder="Título del módulo" />
                        </div>
                        <Input label="Duración" value={m.duracion} onChange={v => actualizarModulo(i, "duracion", v)} placeholder="10 horas" />
                        <div className="md:col-span-3">
                          <Input label="Descripción Corta" value={m.descripcion} onChange={v => actualizarModulo(i, "descripcion", v)} placeholder="Descripción breve..." />
                        </div>
                        <div className="md:col-span-3">
                          <label className="text-xs font-bold text-blue-300 uppercase tracking-wider block mb-1">Video del Módulo (Sube un archivo o pega URL)</label>
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-4">
                              <input type="file" accept="video/*" onChange={(e) => handleSubirVideo(e, i)} className="text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-900 file:text-blue-300 hover:file:bg-blue-800" />
                              {uploadProgress[`video_${i}`] !== undefined && uploadProgress[`video_${i}`] !== null && (
                                <span className="text-xs text-yellow-400 font-bold">Subiendo: {uploadProgress[`video_${i}`]}%</span>
                              )}
                            </div>
                            <Input label="" value={m.videoUrl} onChange={v => actualizarModulo(i, "videoUrl", v)} placeholder="https://www.youtube.com/embed/... o URL de Storage" />
                          </div>
                        </div>
                        <div className="md:col-span-3">
                          <Input label="Contenido Teórico" value={m.teoria} onChange={v => actualizarModulo(i, "teoria", v)} placeholder="Escribe aquí toda la teoría del módulo..." textarea />
                        </div>
                      </div>
                      
                      <div className="bg-white/5 p-4 rounded-xl mb-4">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-xs font-bold text-yellow-400 uppercase tracking-widest">Recursos Descargables</h4>
                          <label className="cursor-pointer text-[10px] px-2 py-1 rounded-lg font-bold"
                            style={{ background: "rgba(245,200,0,0.15)", color: "#f5c800", border: "1px solid rgba(245,200,0,0.3)" }}>
                            ＋ Subir archivo
                            <input type="file" className="hidden" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx" onChange={(e) => handleSubirRecurso(e, i)} />
                          </label>
                        </div>
                        {uploadProgress[`recurso_${i}`] !== undefined && uploadProgress[`recurso_${i}`] !== null && (
                          <p className="text-xs text-yellow-400 font-bold mb-3">Subiendo archivo: {uploadProgress[`recurso_${i}`]}%</p>
                        )}
                        {(!m.recursos || m.recursos.length === 0) ? (
                          <p className="text-xs text-slate-400 text-center py-2">No hay recursos adjuntos.</p>
                        ) : (
                          <div className="flex flex-col gap-2">
                            {m.recursos.map((r, rIdx) => (
                              <div key={rIdx} className="flex items-center justify-between p-2 rounded-lg" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
                                <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-300 hover:text-white truncate flex-1 flex items-center gap-2">
                                  {r.nombre}
                                </a>
                                <button type="button" onClick={() => quitarRecurso(i, rIdx)} className="text-red-400 hover:text-red-300 text-[10px] font-bold ml-3">✕ Quitar</button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="bg-white/5 p-4 rounded-xl">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-xs font-bold text-yellow-400 uppercase tracking-widest">Preguntas del Examen</h4>
                          <button onClick={() => agregarPregunta(i)}
                            className="text-[10px] px-2 py-1 rounded-lg font-bold"
                            style={{ background: "rgba(245,200,0,0.15)", color: "#f5c800", border: "1px solid rgba(245,200,0,0.3)" }}>
                            ＋ Agregar pregunta
                          </button>
                        </div>
                        {(!m.examen || m.examen.length === 0) && (
                          <p className="text-xs text-slate-400 text-center py-3">Aún no hay preguntas. Haz clic en "Agregar pregunta".</p>
                        )}
                        <div className="flex flex-col gap-5">
                          {(m.examen || []).map((preg, pIdx) => (
                            <div key={pIdx} className="p-4 rounded-xl" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
                              <div className="flex items-center justify-between mb-3">
                                <span className="text-[10px] font-black text-blue-200 uppercase">Pregunta {pIdx + 1}</span>
                                {m.examen.length > 1 && (
                                  <button onClick={() => quitarPregunta(i, pIdx)} className="text-red-400 hover:text-red-300 text-[10px] font-bold">✕ Quitar</button>
                                )}
                              </div>
                              <div className="flex flex-col gap-3">
                                <Input label="Pregunta" value={preg.pregunta} onChange={v => actualizarPregunta(i, pIdx, "pregunta", v)} placeholder="¿Cuál es la función principal de...?" />
                                <div className="grid grid-cols-2 gap-2">
                                  {[0, 1, 2, 3].map(opIdx => (
                                    <Input key={opIdx} label={`Opción ${opIdx + 1}`}
                                      value={preg.opciones[opIdx] || ""}
                                      onChange={v => actualizarPregunta(i, pIdx, `opcion${opIdx}`, v)}
                                      placeholder={`Opción ${opIdx + 1}`} />
                                  ))}
                                </div>
                                <div className="flex flex-col gap-1">
                                  <label className="text-xs font-bold text-blue-300 uppercase tracking-wider">Respuesta Correcta</label>
                                  <select
                                    value={preg.respuestaCorrecta}
                                    onChange={e => actualizarPregunta(i, pIdx, "respuestaCorrecta", parseInt(e.target.value))}
                                    className="rounded-lg px-3 py-2 text-sm font-semibold focus:outline-none"
                                    style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", color: "#f5c800" }}>
                                    {[0, 1, 2, 3].map(n => (
                                      <option key={n} value={n} style={{ background: "#1e3a6e", color: "#fff" }}>
                                        Opción {n + 1}: {preg.opciones[n] || "(vacía)"}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-4 justify-end pb-8">
                <button onClick={cancelar}
                  className="px-8 py-3 rounded-xl font-bold text-sm text-blue-300 hover:bg-white/10 transition-all">
                  Cancelar
                </button>
                <button onClick={guardar} disabled={saving}
                  className={`px-10 py-3 rounded-xl font-black text-sm transition-all shadow-lg ${saving ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}`}
                  style={{ background: "#f5c800", color: "#0b1e4d", boxShadow: "0 4px 20px rgba(245,200,0,0.3)" }}>
                  {saving ? "Guardando..." : (editando ? "Guardar cambios" : "Crear curso")}
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {view === "admins" && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-black text-white">Gestión de Administradores</h1>
                <p className="text-blue-300 text-sm mt-1">{adminsList.length} administradores con acceso</p>
              </div>
              <button onClick={cargarAdmins} className="text-blue-300 text-sm hover:text-white flex items-center gap-2">
                Actualizar
              </button>
            </div>

            <div className="mb-8 p-6 rounded-2xl" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
              <h3 className="text-white font-bold mb-4">Añadir nuevo administrador</h3>
              <form onSubmit={handleAddAdmin} className="flex flex-col sm:flex-row gap-4 items-center">
                <input
                  type="email"
                  value={nuevoAdminEmail}
                  onChange={(e) => setNuevoAdminEmail(e.target.value)}
                  placeholder="ejemplo@gmail.com"
                  className="w-full sm:flex-1 px-4 py-3 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-yellow-400"
                  style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)" }}
                />
                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105 whitespace-nowrap"
                  style={{ background: "#f5c800", color: "#0b1e4d" }}
                >
                  ＋ Añadir Admin
                </button>
              </form>
            </div>

            <div className="rounded-2xl overflow-hidden overflow-x-auto" style={{ border: "1px solid rgba(255,255,255,0.1)" }}>
              <table className="w-full">
                <thead>
                  <tr style={{ background: "rgba(255,255,255,0.06)" }}>
                    {["Correo Electrónico", "Rol", "Fecha Creación", "Acciones"].map(h => (
                      <th key={h} className="text-left px-5 py-4 text-xs font-black uppercase tracking-wider text-blue-300">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {adminsList.map((admin, i) => (
                    <tr key={admin.email} style={{ borderTop: "1px solid rgba(255,255,255,0.05)", background: i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.02)" }}>
                      <td className="px-5 py-4 text-sm font-bold text-white">{admin.email}</td>
                      <td className="px-5 py-4">
                        <span className="text-[10px] px-2 py-1 rounded-full font-bold uppercase bg-yellow-400/20 text-yellow-400">
                          {admin.role}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-blue-200">
                        {admin.createdAt ? new Date(admin.createdAt).toLocaleDateString() : "N/A"}
                      </td>
                      <td className="px-5 py-4">
                        {admin.email !== user.email ? (
                          <button onClick={() => handleRemoveAdmin(admin.email)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all hover:scale-105 bg-red-500/15 text-red-400 border border-red-500/20">
                            Quitar
                          </button>
                        ) : (
                          <span className="text-xs text-blue-400 italic">Tú (Actual)</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </div>
      </div>

      <AnimatePresence>
        {confirmarEliminar && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center px-6"
            style={{ background: "rgba(0,0,0,0.7)" }}
            onClick={() => setConfirmarEliminar(null)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="rounded-2xl p-8 max-w-sm w-full text-center"
              style={{ background: "#0b2061", border: "1px solid rgba(239,68,68,0.3)" }}
              onClick={e => e.stopPropagation()}>
              <h2 className="text-xl font-black text-white mb-2">¿Eliminar curso?</h2>
              <p className="text-blue-300 text-sm mb-6">
                Vas a eliminar <strong className="text-white">"{confirmarEliminar.nombre}"</strong>. Esta acción no se puede deshacer.
              </p>
              <div className="flex gap-3">
                <button onClick={() => setConfirmarEliminar(null)}
                  className="flex-1 py-3 rounded-xl text-sm font-bold text-blue-300 hover:bg-white/10 transition-all">
                  Cancelar
                </button>
                <button onClick={() => eliminar(confirmarEliminar.firestoreId, confirmarEliminar.id)}
                  className="flex-1 py-3 rounded-xl text-sm font-black transition-all"
                  style={{ background: "#ef4444", color: "#fff" }}>
                  Sí, eliminar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {reciboViendo && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center px-6 py-10"
            style={{ background: "rgba(0,0,0,0.8)" }}
            onClick={() => setReciboViendo(null)}>
            
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white rounded-xl w-full max-w-lg shadow-2xl overflow-hidden relative text-slate-800"
              onClick={e => e.stopPropagation()}>
              
              <div className="bg-[#1d3a7a] p-6 text-white text-center border-b-[5px] border-[#f5c800]">
                <h2 className="text-2xl font-black tracking-widest">SYSTEM CENTER</h2>
                <p className="text-blue-200 text-xs mt-1 uppercase tracking-widest">Recibo de Pago</p>
              </div>

              <div className="p-8">
                <div className="flex justify-between items-start mb-6 border-b border-slate-100 pb-6">
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Comprobante No.</p>
                    <p className="text-sm font-mono text-slate-700">{reciboViendo.id}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Fecha</p>
                    <p className="text-sm font-semibold">{new Date(reciboViendo.createdAt).toLocaleDateString()} {new Date(reciboViendo.createdAt).toLocaleTimeString()}</p>
                  </div>
                </div>

                <div className="mb-6 flex flex-col gap-4">
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Estudiante</p>
                    <p className="text-base font-bold text-[#1d3a7a]">{reciboViendo.studentName}</p>
                    <p className="text-xs text-slate-500">ID: {reciboViendo.identification} | {reciboViendo.email}</p>
                  </div>
                  
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Concepto</p>
                    <p className="text-sm font-semibold text-slate-700">Certificado Digital - Curso: {reciboViendo.course?.nombre}</p>
                    {reciboViendo.certificate && (
                      <p className="text-xs text-slate-500 mt-1">Cód. Certificado: <span className="font-mono">{reciboViendo.certificate.certificateCode}</span></p>
                    )}
                  </div>

                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Transacción Wompi</p>
                    <p className="text-xs font-mono text-slate-500">Ref: {reciboViendo.reference}</p>
                    <p className="text-xs font-mono text-slate-500">ID: {reciboViendo.providerTransactionId || "N/A"}</p>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl flex justify-between items-center border border-slate-100">
                  <span className="font-bold text-slate-500 uppercase text-xs tracking-widest">Total Pagado</span>
                  <span className="text-2xl font-black text-[#1d3a7a]">{formatCOP(reciboViendo.amount / 100)}</span>
                </div>
                
                <div className="mt-8 text-center text-[10px] text-slate-400 uppercase tracking-widest">
                  <p>System Center SAS - Institución Educativa</p>
                  <p>Documento generado automáticamente</p>
                </div>
              </div>

              <button onClick={() => setReciboViendo(null)} className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-black/10 text-slate-600 hover:bg-black/20 transition-colors">
                ✕
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

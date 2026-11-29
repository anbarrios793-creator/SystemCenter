import { useContext, useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { AppContext } from "../../context/Context";
import { PRECIO_CERTIFICADO, formatCOP } from "../../utils/certificados";
import toast from "react-hot-toast";
import {
  getUserCourses,
  getUserCertificates,
  createCertificateRequest,
  createPaymentIntent
} from "../../firebase/certificadosService";
import { getUserProfile } from "../../firebase/usersService";

const PASOS = ["Datos", "Resumen", "Pago"];

const WOMPI_PUBLIC_KEY = "pub_prod_qELjE7awwVKJvXiULF4fbNcHkSjgtpF6";

function generarReferencia(cursoId, timestamp) {
  return `SC-CERT-${cursoId}-${timestamp}`;
}

export default function CertificadoPage() {
  const { id } = useParams();
  const { courses, user } = useContext(AppContext);

  const cursoId = id;
  const curso = courses.find((c) => String(c.id) === String(id));

  const [enrollment, setEnrollment] = useState(null);
  const [cert, setCert] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(user && cursoId));
  const [paso, setPaso] = useState(0);
  const [datos, setDatos] = useState({
    nombreCompleto: user?.name || "",
    numeroCedula: "",
    correo: user?.email || "",
  });
  const [errores, setErrores] = useState({});

  useEffect(() => {
    if (!user || !cursoId) return;
    let cancelled = false;

    const loadData = async () => {
      try {
        const [coursesRes, certsRes, profile] = await Promise.all([
          getUserCourses({ userId: user.email }),
          getUserCertificates({ userId: user.email }),
          getUserProfile(user.uid)
        ]);
        if (cancelled) return;
        const enroll = coursesRes.data.enrollments.find(e => String(e.courseId) === String(cursoId));
        const certificate = certsRes.data.certificates.find(c => String(c.courseId) === String(cursoId));
        setEnrollment(enroll || null);
        setCert(certificate || null);

        if (profile) {
          setDatos({
            nombreCompleto: profile.nombres ? `${profile.nombres} ${profile.apellidos}` : user?.name || "",
            numeroCedula: profile.numeroDocumento || "",
            correo: user?.email || "",
          });
        }
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadData();
    return () => { cancelled = true; };
  }, [user, cursoId]);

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
    return <div className="text-center py-32 font-bold text-xl" style={{ color: "#1d3a7a" }}>Cargando...</div>;
  }

  if (!curso || !enrollment || enrollment.status !== "COMPLETED") {
    return (
      <div className="flex items-center justify-center min-h-[60vh] flex-col gap-4">
        <p className="text-xl font-bold" style={{ color: "#1d3a7a" }}>
          {!curso ? "Curso no encontrado" : "Aún no has completado este curso"}
        </p>
        <Link to={`/cursos/${cursoId}`} className="px-6 py-3 rounded-xl font-bold text-sm" style={{ background: "#1d3a7a", color: "#f5c800" }}>
          {!curso ? "Ver cursos" : "Ir al curso"}
        </Link>
      </div>
    );
  }

  if (cert) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] flex-col gap-4">
        <p className="text-xl font-bold" style={{ color: "#1d3a7a" }}>Ya tienes un certificado para este curso</p>
        <p className="text-slate-500">{cert.certificateCode}</p>
        <div className="flex gap-3">
          <Link to="/mis-cursos" className="px-6 py-3 rounded-xl font-bold text-sm" style={{ background: "#1d3a7a", color: "#f5c800" }}>Ver mis certificados</Link>
        </div>
      </div>
    );
  }

  const validar = () => {
    const e = {};
    if (!datos.nombreCompleto.trim() || datos.nombreCompleto.trim().length < 4) e.nombreCompleto = "Ingresa tu nombre completo";
    if (!datos.numeroCedula.trim() || !/^\d{6,12}$/.test(datos.numeroCedula.trim())) e.numeroCedula = "Ingresa un número de cédula válido (6-12 dígitos)";
    if (!datos.correo.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo)) e.correo = "Ingresa un correo válido";
    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (paso === 0 && !validar()) return;
    setPaso((p) => p + 1);
  };

  const handlePagar = async () => {
    toast.loading("Preparando pago seguro...", { id: "pago" });
    const referencia = generarReferencia(cursoId, Date.now());

    localStorage.setItem("sc_pending_referencia", referencia);
    localStorage.setItem("sc_cert_data", JSON.stringify({
      nombreCompleto: datos.nombreCompleto,
      numeroCedula: datos.numeroCedula,
      correo: datos.correo,
      cursoId: cursoId,
      userId: user.email
    }));

    try {
      const resReq = await createCertificateRequest({
        userId: user.email, courseId: cursoId,
        fullName: datos.nombreCompleto,
        identificationNumber: datos.numeroCedula, email: datos.correo
      });
      await createPaymentIntent({
        requestId: resReq.data.certificateRequest_insert.id,
        userId: user.email, courseId: cursoId, reference: referencia
      });

      toast.dismiss("pago");
      const amountInCents = PRECIO_CERTIFICADO * 100;
      window.location.href = `https://checkout.wompi.co/p/?public-key=${WOMPI_PUBLIC_KEY}&currency=COP&amount-in-cents=${amountInCents}&reference=${referencia}`;
    } catch (e) {
      console.error("Error al crear intención de pago:", e);
      toast.error("Hubo un error de conexión. Intenta de nuevo.", { id: "pago" });
    }
  };

  const simularPagoDev = async () => {
    toast.loading("Simulando pago...", { id: "pago" });
    const referencia = generarReferencia(cursoId, Date.now());

    localStorage.setItem("sc_pending_referencia", referencia);
    localStorage.setItem("sc_cert_data", JSON.stringify({
      nombreCompleto: datos.nombreCompleto,
      numeroCedula: datos.numeroCedula,
      correo: datos.correo,
      cursoId: cursoId,
      userId: user.email
    }));

    try {
      const resReq = await createCertificateRequest({
        userId: user.email, courseId: cursoId,
        fullName: datos.nombreCompleto,
        identificationNumber: datos.numeroCedula, email: datos.correo
      });
      await createPaymentIntent({
        requestId: resReq.data.certificateRequest_insert.id,
        userId: user.email, courseId: cursoId, reference: referencia
      });
      toast.dismiss("pago");
      window.location.href = `${window.location.origin}/pago/resultado?id=TEST-${Date.now()}`;
    } catch (e) {
      console.error("Error al simular pago:", e);
      toast.error("Error en simulación", { id: "pago" });
    }
  };

  return (
    <div style={{ background: "#f0f4ff", minHeight: "100vh" }}>
      <div className="py-10 px-6 text-center text-white" style={{ background: "linear-gradient(135deg, #0b1e4d, #1d3a7a)" }}>
        <h1 className="text-3xl font-black mb-2">Obtener Certificado</h1>
        <p className="text-blue-200 mb-8">Curso: <strong className="text-white">{curso.nombre}</strong></p>

        <div className="flex items-center justify-center gap-2 max-w-xs mx-auto">
          {PASOS.map((label, i) => (
            <div key={i} className="flex items-center gap-2 flex-1">
              <div className="flex flex-col items-center flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${i < paso ? "bg-green-500 text-white" :
                    i === paso ? "text-[#0b1e4d]" : "bg-white/20 text-white/50"
                  }`} style={i === paso ? { background: "#f5c800" } : {}}>
                  {i < paso ? "✓" : i + 1}
                </div>
                <span className={`text-[10px] mt-1 uppercase tracking-wider ${i === paso ? "text-white font-bold" : "text-blue-300"}`}>{label}</span>
              </div>
              {i < PASOS.length - 1 && (
                <div className="flex-1 h-px mt-[-16px]" style={{ background: i < paso ? "#10b981" : "rgba(255,255,255,0.2)" }} />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-lg mx-auto px-6 py-10">
        <AnimatePresence mode="wait">
          {paso === 0 && (
            <motion.div key="p0" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
              className="rounded-2xl p-8" style={{ background: "#fff", border: "1px solid #e8eef8", boxShadow: "0 4px 24px rgba(29,58,122,0.08)" }}>
              <h2 className="text-xl font-black mb-6" style={{ color: "#1d3a7a" }}>Tus datos para el certificado</h2>

              <div className="mb-5">
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "#1d3a7a" }}>Curso</label>
                <div className="px-4 py-3 rounded-xl text-sm font-semibold" style={{ background: "#f0f4ff", color: "#1d3a7a", border: "1px solid #e8eef8" }}>
                  {curso.nombre}
                </div>
              </div>

              {[
                { key: "nombreCompleto", label: "Nombre Completo", placeholder: "Ej: María García López", type: "text" },
                { key: "numeroCedula", label: "Número de Cédula", placeholder: "Ej: 1234567890", type: "text" },
                { key: "correo", label: "Correo Electrónico", placeholder: "tu@correo.com", type: "email" },
              ].map(({ key, label, placeholder, type }) => (
                <div key={key} className="mb-5">
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: "#1d3a7a" }}>{label}</label>
                  <input
                    type={type}
                    value={datos[key]}
                    readOnly
                    placeholder={placeholder}
                    className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none transition-all cursor-not-allowed opacity-80"
                    style={{
                      border: errores[key] ? "1.5px solid #ef4444" : "1.5px solid #e8eef8",
                      background: "#e8eef8", color: "#1d3a7a",
                    }}
                  />
                  {errores[key] && <p className="text-red-500 text-xs mt-1">{errores[key]}</p>}
                </div>
              ))}

              <p className="text-xs text-slate-400 mb-6">Estos datos son los mismos de tu inscripción y no pueden ser modificados. Aparecerán exactamente así en el certificado.</p>

              <motion.button onClick={handleNext}
                className="w-full py-4 rounded-xl font-black text-base transition-all"
                style={{ background: "#f5c800", color: "#0b1e4d" }}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                Continuar →
              </motion.button>
            </motion.div>
          )}

          {paso === 1 && (
            <motion.div key="p1" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
              className="rounded-2xl p-8" style={{ background: "#fff", border: "1px solid #e8eef8", boxShadow: "0 4px 24px rgba(29,58,122,0.08)" }}>
              <h2 className="text-xl font-black mb-6" style={{ color: "#1d3a7a" }}>Confirma tus datos</h2>

              <div className="rounded-xl p-5 mb-6 flex flex-col gap-3" style={{ background: "#f0f4ff", border: "1px solid #e8eef8" }}>
                {[
                  { label: "Curso", value: curso.nombre },
                  { label: "Nombre", value: datos.nombreCompleto },
                  { label: "Cédula", value: datos.numeroCedula },
                  { label: "Correo", value: datos.correo },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="text-xs text-slate-400 uppercase tracking-wide">{label}</p>
                    <p className="font-semibold text-sm" style={{ color: "#1d3a7a" }}>{value}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-xl p-5 mb-6" style={{ background: "linear-gradient(135deg, #1d3a7a, #0b2061)", color: "#fff" }}>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-blue-200 text-sm">Certificado digital</p>
                    <p className="text-xs text-blue-300 mt-0.5">Formato PDF · Verificable en línea · Código único</p>
                  </div>
                  <p className="text-2xl font-black" style={{ color: "#f5c800" }}>{formatCOP(PRECIO_CERTIFICADO)}</p>
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={() => setPaso(0)}
                  className="flex-1 py-3 rounded-xl font-bold text-sm transition-all"
                  style={{ background: "#f0f4ff", color: "#1d3a7a", border: "1px solid #e8eef8" }}>
                  ← Volver
                </button>
                <motion.button onClick={() => setPaso(2)}
                  className="flex-1 py-3 rounded-xl font-black text-sm transition-all"
                  style={{ background: "#f5c800", color: "#0b1e4d" }}
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  ✓ Confirmar →
                </motion.button>
              </div>
            </motion.div>
          )}

          {paso === 2 && (
            <motion.div key="p2" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
              className="rounded-2xl p-8" style={{ background: "#fff", border: "1px solid #e8eef8", boxShadow: "0 4px 24px rgba(29,58,122,0.08)" }}>
              <h2 className="text-xl font-black mb-2" style={{ color: "#1d3a7a" }}>Pagar Certificado</h2>
              <p className="text-sm text-slate-500 mb-6">
                Serás redirigido a Wompi, la pasarela de pago segura, para completar tu pago de <strong>{formatCOP(PRECIO_CERTIFICADO)}</strong>.
              </p>

              <div className="grid grid-cols-2 gap-3 mb-6">
                {[
                  "Tarjeta Débito / Crédito",
                  "PSE",
                  "Nequi",
                  "Efecty / Bancolombia",
                ].map((label) => (
                  <div key={label} className="flex items-center justify-center p-3 rounded-xl text-xs font-semibold text-center"
                    style={{ background: "#f0f4ff", color: "#1d3a7a", border: "1px solid #e8eef8" }}>
                    {label}
                  </div>
                ))}
              </div>

              <div className="flex items-start gap-2 p-3 rounded-xl mb-6 text-xs text-green-700"
                style={{ background: "#f0fdf4", border: "1px solid #86efac" }}>
                <p>Pago 100% seguro con cifrado SSL. Tus datos de tarjeta son manejados exclusivamente por Wompi. System Center no almacena información de pago.</p>
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex gap-4">
                  <button
                    onClick={handlePagar}
                    className="flex-1 py-3.5 rounded-xl text-sm font-black transition-all hover:scale-[1.02] active:scale-95"
                    style={{ background: "#f5c800", color: "#0b1e4d", boxShadow: "0 8px 24px rgba(245,200,0,0.3)" }}
                  >
                    Ir a Pagar {formatCOP(PRECIO_CERTIFICADO)} →
                  </button>
                  {window.location.hostname === "localhost" && (
                    <button
                      onClick={simularPagoDev}
                      className="flex-1 py-3.5 rounded-xl text-sm font-black transition-all hover:scale-[1.02] active:scale-95"
                      style={{ background: "#10b981", color: "#fff", boxShadow: "0 8px 24px rgba(16,185,129,0.3)" }}
                    >
                      Simular Pago (Sin cobrar)
                    </button>
                  )}
                </div>
                <button onClick={() => setPaso(1)}
                  className="w-full py-3 rounded-xl font-bold text-sm text-slate-500 hover:text-slate-700 transition-all">
                  ← Volver
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}



import { useState, useContext, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { AppContext } from "../../context/Context";
import QRCode from "qrcode";
import { verifyCertificateByCode } from "../../firebase/certificadosService";

export default function VerificarCertificado() {
  const { codigo } = useParams();
  const { courses } = useContext(AppContext);

  const [inputCodigo, setInputCodigo] = useState(codigo || "");
  const [resultado, setResultado] = useState(null);
  const [certificado, setCertificado] = useState(null);
  const [curso, setCurso] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [loading, setLoading] = useState(() => Boolean(codigo));

  const verificar = useCallback(async (codeToVerify) => {
    if (!codeToVerify.trim()) return;

    setLoading(true);
    try {
      const res = await verifyCertificateByCode({ code: codeToVerify.trim().toUpperCase() });
      const certs = res.data.certificates;

      if (certs && certs.length > 0) {
        const cert = certs[0];
        setCertificado(cert);
        setCurso(courses.find(c => c.id === cert.courseId));
        setResultado("valido");

        QRCode.toDataURL(window.location.origin + `/verificar/${cert.certificateCode}`, {
          width: 150, margin: 2, color: { dark: '#1d3a7a', light: '#ffffff' }
        }).then(url => setQrDataUrl(url)).catch(console.error);
      } else {
        setResultado("invalido");
        setCertificado(null);
        setCurso(null);
      }
    } catch {
      setResultado("invalido");
      setCertificado(null);
      setCurso(null);
    } finally {
      setLoading(false);
    }
  }, [courses]);

  useEffect(() => {
    if (!codigo) return;
    let cancelled = false;

    const verifyFromUrl = async () => {
      try {
        const res = await verifyCertificateByCode({ code: codigo.trim().toUpperCase() });
        if (cancelled) return;
        const certs = res.data.certificates;

        if (certs && certs.length > 0) {
          const cert = certs[0];
          setCertificado(cert);
          setCurso(courses.find(c => c.id === cert.courseId));
          setResultado("valido");
          QRCode.toDataURL(window.location.origin + `/verificar/${cert.certificateCode}`, {
            width: 150, margin: 2, color: { dark: '#1d3a7a', light: '#ffffff' }
          }).then(url => { if (!cancelled) setQrDataUrl(url); }).catch(console.error);
        } else {
          setResultado("invalido");
          setCertificado(null);
          setCurso(null);
        }
      } catch {
        if (!cancelled) {
          setResultado("invalido");
          setCertificado(null);
          setCurso(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    verifyFromUrl();
    return () => { cancelled = true; };
  }, [codigo, courses]);

  const handleSubmit = (e) => {
    e.preventDefault();
    verificar(inputCodigo);
  };

  return (
    <div style={{ background: "#f8faff", minHeight: "100vh" }}>
      <div className="py-16 px-6 text-center text-white" style={{ background: "linear-gradient(135deg, #0b1e4d, #1d3a7a)" }}>
        <h1 className="text-3xl md:text-4xl font-black mb-4">Verificación de Certificados</h1>
        <p className="text-blue-200 max-w-2xl mx-auto">
          Sistema oficial de validación de credenciales. Ingresa el código único para verificar la autenticidad de un certificado emitido por System Center.
        </p>
      </div>

      <div className="max-w-3xl mx-auto px-6 -mt-8 pb-20">
        <div className="rounded-2xl p-6 md:p-8 shadow-xl mb-8" style={{ background: "#fff" }}>
          <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4">
            <input
              type="text"
              value={inputCodigo}
              onChange={(e) => setInputCodigo(e.target.value.toUpperCase())}
              placeholder="Ej: CERT-2026-000001"
              className="flex-1 px-5 py-4 rounded-xl text-base font-bold text-center md:text-left focus:outline-none transition-all uppercase"
              style={{ background: "#f0f4ff", border: "2px solid #e8eef8", color: "#1d3a7a" }}
            />
            <motion.button
              type="submit"
              disabled={loading}
              className="px-8 py-4 rounded-xl font-black text-base transition-all whitespace-nowrap"
              style={{ background: "#f5c800", color: "#0b1e4d", opacity: loading ? 0.7 : 1 }}
              whileHover={{ scale: loading ? 1 : 1.02 }}
              whileTap={{ scale: loading ? 1 : 0.98 }}
            >
              {loading ? "Verificando..." : "Verificar"}
            </motion.button>
          </form>
        </div>

        <AnimatePresence mode="wait">
          {resultado === "valido" && certificado && curso && (
            <motion.div
              key="valido"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="rounded-3xl overflow-hidden shadow-2xl"
              style={{ background: "#fff", border: "1px solid #e8eef8" }}
            >
              <div className="px-8 py-6 text-center" style={{ background: "#f0fdf4", borderBottom: "1px solid #bbf7d0" }}>
                <div className="w-16 h-16 rounded-full flex items-center justify-center text-3xl mx-auto mb-3 shadow-lg"
                  style={{ background: "#10b981", color: "#fff" }}>✓</div>
                <h2 className="text-2xl font-black text-green-700">Certificado Válido</h2>
                <p className="text-green-600 font-semibold">{certificado.certificateCode}</p>
              </div>

              <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 flex flex-col gap-6">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: "#64748b" }}>Estudiante</p>
                    <p className="text-xl font-black uppercase" style={{ color: "#1d3a7a" }}>{certificado.fullName}</p>
                    <p className="text-sm text-slate-500 mt-1">C.C. {certificado.identificationNumber?.replace(/.(?=.{4})/g, '*')}</p>
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: "#64748b" }}>Curso Completado</p>
                    <p className="text-lg font-bold" style={{ color: "#1d3a7a" }}>{curso.nombre}</p>
                    <span className="inline-block px-2 py-1 mt-2 rounded text-[10px] font-bold uppercase" style={{ background: "#f0f4ff", color: "#1d3a7a" }}>
                      {curso.categoria}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: "#64748b" }}>Fecha de Emisión</p>
                    <p className="text-base font-semibold" style={{ color: "#1d3a7a" }}>
                      {new Date(certificado.issueDate).toLocaleDateString("es-CO", { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center border-t md:border-t-0 md:border-l pt-6 md:pt-0 md:pl-6" style={{ borderColor: "#e8eef8" }}>
                  {qrDataUrl && <img src={qrDataUrl} alt="QR Code" className="w-32 h-32 mb-4" />}
                  <div className="text-center">
                    <p className="text-[10px] font-bold uppercase text-slate-400">Estado</p>
                    <span className="inline-block mt-1 px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 uppercase tracking-wider">
                      Activo / Vigente
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {resultado === "invalido" && (
            <motion.div
              key="invalido"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="rounded-3xl p-10 text-center shadow-xl"
              style={{ background: "#fff", border: "1px solid #fecaca" }}
            >
              <div className="w-20 h-20 rounded-full flex items-center justify-center text-4xl mx-auto mb-4 shadow-lg"
                style={{ background: "#ef4444", color: "#fff" }}>✗</div>
              <h2 className="text-2xl font-black text-red-600 mb-2">Certificado No Encontrado</h2>
              <p className="text-slate-600 max-w-md mx-auto">
                El código <strong>{inputCodigo}</strong> no existe en nuestra base de datos o el certificado ha sido revocado. 
                Por favor, verifica el código e inténtalo nuevamente.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

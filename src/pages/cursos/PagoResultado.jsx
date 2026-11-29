import { useEffect, useState, useContext, useRef } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { AppContext } from "../../context/Context";
import { formatCOP } from "../../utils/certificados";
import { getPaymentStatus, getUserCertificates, simulateWebhook } from "../../firebase/certificadosService";
import { generarPDFCertificado, descargarPDFCertificado } from "../../utils/pdfGenerator";
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../../firebase/config';
import toast from "react-hot-toast";

export default function PagoResultado() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, courses } = useContext(AppContext);

  const [estado, setEstado] = useState(() => {
    const wompiId = new URLSearchParams(location.search).get("id");
    return wompiId ? "verificando" : "error";
  });
  const [transaccion, setTransaccion] = useState(null);
  const [certificado, setCertificado] = useState(null);
  const [curso, setCurso] = useState(null);
  const procesadoRef = useRef(false);
  const emailSentRef = useRef(false);

  useEffect(() => {
    if (procesadoRef.current) return;
    procesadoRef.current = true;

    const queryParams = new URLSearchParams(location.search);
    const wompiId = queryParams.get("id");

    if (!wompiId) return;

    const verificarPago = async () => {
      try {
        const referencia = localStorage.getItem("sc_pending_referencia");
        if (!referencia) {
          setEstado("error");
          return;
        }


        if (wompiId.startsWith("TEST-")) {
          const mockTx = { 
            id: wompiId, 
            reference: referencia, 
            status: "APPROVED", 
            amount_in_cents: 150000 
          };
          setTransaccion(mockTx);
          try {
            await simulateWebhook(mockTx.id, referencia, mockTx.amount_in_cents, "APPROVED");
          } catch (err) {
            console.error("Error en Webhook simulado", err);
            setEstado("rechazado");
            return;
          }
          const payRes = await getPaymentStatus({ reference: referencia });
          const payment = payRes.data.payments[0];
          if (payment && payment.status === "APPROVED") {
            setEstado("aprobado");
            const certsRes = await getUserCertificates({ userId: user?.email || "" });
            const cert = certsRes.data.certificates.find(c => c.certificateRequestId === payment.certificateRequestId);
            if (cert) { 
              setCertificado(cert); 
              setCurso(courses.find(c => String(c.id) === String(cert.courseId))); 
            }
            localStorage.removeItem("sc_pending_referencia");
          } else {
            setEstado("rechazado");
          }
          return;
        }

        const res = await fetch(`https://production.wompi.co/v1/transactions/${wompiId}`);
        const data = await res.json();

        if (data && data.data) {
          const tx = data.data;
          setTransaccion(tx);

          try {
            await simulateWebhook(tx.id, referencia, tx.amount_in_cents, tx.status);
          } catch (err) {
            console.error("Error en Webhook", err);
            setEstado("rechazado");
            return;
          }

          const payRes = await getPaymentStatus({ reference: referencia });
          const payment = payRes.data.payments[0];

          if (payment && payment.status === "APPROVED") {
            setEstado("aprobado");
            const certsRes = await getUserCertificates({ userId: user?.email || "" });
            const cert = certsRes.data.certificates.find(c => c.certificateRequestId === payment.certificateRequestId);
            if (cert) {
              setCertificado(cert);
              setCurso(courses.find(c => String(c.id) === String(cert.courseId)));
            }
            localStorage.removeItem("sc_pending_referencia");
          } else if (payment && payment.status === "PENDING") {
            setEstado("pendiente");
          } else {
            setEstado("rechazado");
          }
        } else {
          setEstado("error");
        }
      } catch (err) {
        console.error("Error al verificar transacción", err);
        setEstado("error");
      }
    };

    verificarPago();
  }, [location, user, courses]);

  useEffect(() => {
    if (estado === "aprobado" && certificado && curso && !emailSentRef.current) {
      emailSentRef.current = true;

      const sendCertificateEmail = async () => {
        try {
          const doc = await generarPDFCertificado(certificado, curso);
          const pdfBlob = doc.output('blob');
          
          const storageRef = ref(storage, `certificados/${certificado.certificateCode}.pdf`);
          await uploadBytes(storageRef, pdfBlob);
          const downloadUrl = await getDownloadURL(storageRef);

          const emailjs = await import('@emailjs/browser');
          emailjs.init("jqmHuao29w94VwNzj");

          const templateParams = {
            email: user?.email || certificado.userId,
            nombre: certificado.fullName,
            curso: `${curso.nombre}. \n\nPuedes descargar tu certificado oficial en el siguiente enlace: ${downloadUrl}`
          };

          try {
            const response = await emailjs.send(
              "service_6ancv17",
              "template_pp5th4r",
              templateParams
            );
            toast.success("Certificado enviado a tu correo", { id: "email_cert" });
          } catch (emailErr) {
            console.error("Error devuelto directamente por EmailJS:", emailErr);
            throw new Error(emailErr?.text || "Error en EmailJS", { cause: emailErr });
          }
        } catch (error) {
          console.error("Error General al enviar el certificado por correo:", error);
          toast.error("Error enviando el correo: " + (error?.message || "Desconocido"), { id: "email_cert", duration: 6000 });
        }
      };

      sendCertificateEmail();
    }
  }, [estado, certificado, curso, user]);

  const handleDownload = async () => {
    if (!certificado || !curso) return;
    toast.loading("Generando PDF...", { id: "pdf" });
    try {
      await descargarPDFCertificado(certificado, curso);
      toast.success("Descarga completada", { id: "pdf" });
    } catch (e) {
      console.error(e);
      toast.error("Error al generar el PDF", { id: "pdf" });
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] p-6" style={{ background: "#f0f4ff" }}>
      <motion.div 
        className="w-full max-w-lg rounded-3xl p-10 text-center"
        style={{ background: "#fff", boxShadow: "0 10px 40px rgba(29,58,122,0.1)" }}
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
      >
        {estado === "verificando" && (
          <div className="flex flex-col items-center gap-6">
            <div className="w-16 h-16 border-4 border-[#e8eef8] border-t-[#1d3a7a] rounded-full animate-spin" />
            <div>
              <h2 className="text-2xl font-black mb-2" style={{ color: "#1d3a7a" }}>Verificando Pago</h2>
              <p className="text-slate-500">Estamos confirmando tu transacción con el banco. Por favor no cierres esta ventana.</p>
            </div>
          </div>
        )}

        {estado === "aprobado" && (
          <div className="flex flex-col items-center gap-6">
            <div className="w-24 h-24 rounded-full flex items-center justify-center text-5xl mb-2"
              style={{ background: "#10b981", color: "#fff", boxShadow: "0 0 40px rgba(16,185,129,0.4)" }}>
              ✓
            </div>
            <div>
              <h2 className="text-3xl font-black mb-2 text-green-600">¡Pago Aprobado!</h2>
              <p className="text-slate-500 mb-6">Tu pago por {transaccion && formatCOP(transaccion.amount_in_cents / 100)} se procesó correctamente.</p>
              
              <div className="p-5 rounded-2xl mb-8" style={{ background: "#f0f4ff", border: "1px dashed #a8bef0" }}>
                <p className="text-sm font-bold uppercase tracking-wider mb-2" style={{ color: "#1d3a7a" }}>Certificado Generado</p>
                <p className="text-xl font-black mb-1" style={{ color: "#f5c800" }}>{certificado?.certificateCode}</p>
                <p className="text-xs text-slate-500">El certificado ya está disponible en tu panel.</p>
              </div>

              <div className="flex flex-col gap-3 w-full">
                <button
                  onClick={handleDownload}
                  className="w-full py-4 rounded-xl font-black text-base transition-all flex justify-center items-center gap-2"
                  style={{ background: "#f5c800", color: "#0b1e4d" }}
                >
                  Descargar Certificado PDF
                </button>
                <Link
                  to="/mis-cursos"
                  className="w-full py-3 rounded-xl font-bold text-sm transition-all"
                  style={{ background: "#f0f4ff", color: "#1d3a7a" }}
                >
                  Ir a Mis Cursos
                </Link>
              </div>
            </div>
          </div>
        )}

        {estado === "pendiente" && (
          <div className="flex flex-col items-center gap-6">
            <div className="w-24 h-24 rounded-full flex items-center justify-center text-3xl font-black mb-2"
              style={{ background: "#f5c800", color: "#0b1e4d", boxShadow: "0 0 40px rgba(245,200,0,0.4)" }}>
              ...
            </div>
            <div>
              <h2 className="text-3xl font-black mb-2 text-yellow-600">Pago en Proceso</h2>
              <p className="text-slate-500 mb-6">Tu pago por {transaccion && formatCOP(transaccion.amount_in_cents / 100)} está siendo verificado por la entidad financiera.</p>
              
              <div className="p-5 rounded-2xl mb-8" style={{ background: "#fef9c3", border: "1px dashed #fde047" }}>
                <p className="text-sm font-bold uppercase tracking-wider mb-2" style={{ color: "#854d0e" }}>¿Qué sigue?</p>
                <p className="text-xs text-slate-700">Dependiendo de tu método de pago (ej. PSE), esto puede tardar unos minutos. En cuanto se apruebe, el certificado aparecerá en tu panel.</p>
              </div>

              <div className="flex flex-col gap-3 w-full">
                <Link
                  to="/mis-cursos"
                  className="w-full py-4 rounded-xl font-black text-base transition-all flex justify-center items-center gap-2"
                  style={{ background: "#1d3a7a", color: "#f5c800" }}
                >
                  Ir a Mis Cursos
                </Link>
              </div>
            </div>
          </div>
        )}

        {(estado === "rechazado" || estado === "error") && (
          <div className="flex flex-col items-center gap-6">
            <div className="w-24 h-24 rounded-full flex items-center justify-center text-5xl mb-2"
              style={{ background: "#ef4444", color: "#fff", boxShadow: "0 0 40px rgba(239,68,68,0.4)" }}>
              ✗
            </div>
            <div>
              <h2 className="text-3xl font-black mb-2 text-red-600">
                {estado === "rechazado" ? "Pago Rechazado" : "Error en el pago"}
              </h2>
              <p className="text-slate-500 mb-6">
                {estado === "rechazado" 
                  ? "Tu banco o entidad financiera rechazó la transacción. Tu cuenta no ha sido debitada."
                  : "Ocurrió un error al verificar tu pago o la transacción no fue encontrada."}
              </p>
              
              {transaccion && (
                <p className="text-xs text-slate-400 mb-8 font-mono">Ref: {transaccion.reference}</p>
              )}

              <div className="flex flex-col gap-3 w-full">
                <button
                  onClick={() => navigate(-1)}
                  className="w-full py-4 rounded-xl font-black text-base transition-all"
                  style={{ background: "#1d3a7a", color: "#f5c800" }}
                >
                  Volver a intentar
                </button>
                <Link
                  to="/mis-cursos"
                  className="w-full py-3 rounded-xl font-bold text-sm transition-all"
                  style={{ background: "#f0f4ff", color: "#1d3a7a" }}
                >
                  Cancelar y volver al panel
                </Link>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

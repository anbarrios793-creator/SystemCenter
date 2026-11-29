import { motion } from "motion/react";

export default function Requerimientos() {
  return (
    <div style={{ background: "#f0f4ff", minHeight: "100vh" }} className="py-12 px-6">
      <div className="max-w-5xl mx-auto">
        <motion.div 
          className="text-center mb-10"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="inline-block text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4"
            style={{ background: "rgba(29,58,122,0.08)", color: "#1d3a7a", border: "1px solid rgba(29,58,122,0.2)" }}>
            Información Institucional
          </span>
          <h1 className="text-3xl md:text-5xl font-black mb-4" style={{ color: "#1d3a7a" }}>
            Requerimientos y Plataforma
          </h1>
          <p className="text-slate-500 max-w-2xl mx-auto">
            Conoce toda la información técnica, digital y financiera que hace posible la experiencia de aprendizaje en System Center.
          </p>
        </motion.div>

        <motion.div 
          className="border border-slate-100 rounded-2xl overflow-hidden shadow-lg mb-12" 
          style={{ background: "#fafcff" }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="text-center py-8 px-6 bg-white border-b border-slate-100 flex flex-col items-center">
            <h2 className="font-black text-3xl tracking-tight" style={{ color: "#1d3a7a" }}>PAGOS VIRTUALES</h2>
            <p className="text-sm font-bold mt-2" style={{ color: "#f5c800" }}>Fáciles, seguros y al alcance de todos</p>
          </div>

          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
              <div className="rounded-xl overflow-hidden shadow-sm border border-blue-100 flex flex-col">
                <h3 className="font-bold text-sm text-white text-center py-3 bg-blue-600 uppercase">¿Qué son los pagos virtuales?</h3>
                <div className="p-6 bg-blue-50 flex-1 flex items-center justify-center">
                  <p className="text-sm text-slate-700 leading-relaxed font-medium text-center">
                    Son transacciones electrónicas que permiten realizar pagos de manera rápida, segura y desde cualquier lugar, sin necesidad de efectivo.
                  </p>
                </div>
              </div>
              
              <div className="rounded-xl overflow-hidden shadow-sm border border-green-100 flex flex-col">
                <h3 className="font-bold text-sm text-white text-center py-3 bg-green-600 uppercase px-2">Plataformas Disponibles en Colombia</h3>
                <div className="p-6 bg-green-50 flex-1 flex flex-col justify-between">
                  <div className="flex flex-wrap justify-center gap-2.5 text-xs font-bold text-slate-700 mb-4">
                    {['ePayco', 'Wompi', 'Mercado Pago', 'PayU', 'Sistecrédito', 'PSE', 'Nequi', 'Daviplata'].map(plat => (
                      <span key={plat} className="px-3 py-1.5 bg-white rounded border border-green-200 shadow-sm">{plat}</span>
                    ))}
                  </div>
                  <p className="text-xs text-green-700 font-semibold flex items-start gap-2 leading-tight">
                    <span className="bg-green-600 text-white rounded-full w-4 h-4 flex items-center justify-center flex-shrink-0 mt-0.5">✓</span>
                    Estas plataformas permiten recibir pagos con tarjetas débito, crédito, transferencias bancarias y billeteras digitales.
                  </p>
                </div>
              </div>
            </div>

            <div className="mb-10">
              <h3 className="font-bold text-sm text-white text-center py-3 uppercase rounded-t-xl" style={{ background: "#0b30a6" }}>Beneficios</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-px bg-slate-200 border-x border-b border-slate-200 rounded-b-xl overflow-hidden">
                {[
                  { t: "Disponibilidad 24/7", d: "Recibe pagos en cualquier momento y lugar." },
                  { t: "Seguridad", d: "Transacciones protegidas con protocolos y encriptación." },
                  { t: "Comodidad", d: "Facilita el pago sin filas ni trámites presenciales." },
                  { t: "Control y seguimiento", d: "Reporte en tiempo real de pagos y conciliación." },
                  { t: "Menos costos", d: "Reduce costos operativos y manejo de efectivo." }
                ].map((b) => (
                  <div key={b.t} className="text-center bg-white p-4 flex flex-col items-center justify-center">
                    <h4 className="text-xs font-bold text-slate-800 mb-2 leading-tight">{b.t}</h4>
                    <p className="text-[10px] text-slate-500 leading-relaxed">{b.d}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-8">
              <h3 className="font-bold text-sm text-white text-center py-3 uppercase rounded-t-xl" style={{ background: "#512da8" }}>Ventajas para tu Institución y Estudiantes</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-px bg-purple-200 border-x border-b border-purple-200 rounded-b-xl overflow-hidden">
                {[
                  "Mejora la experiencia de pago de tus estudiantes.",
                  "Aumenta la matrícula y reduce la deserción.",
                  "Integración fácil con tu plataforma educativa.",
                  "Automatización de procesos y emisión de comprobantes.",
                  "Pagos nacionales e internacionales."
                ].map((d, i) => (
                  <div key={i} className="text-center bg-purple-50 p-4 flex flex-col items-center justify-center">
                    <p className="text-[10px] text-purple-900 leading-relaxed font-medium">{d}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-6" style={{ background: "#0b1e4d" }}>
              <div className="flex items-center gap-4">
                <p className="text-sm font-bold leading-relaxed uppercase text-white">
                  Transformamos la forma de pagar,<br/>
                  <span className="text-yellow-400">para que tu institución siga creciendo.</span>
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-white uppercase tracking-wider">
                <span className="flex items-center gap-1.5"><span className="text-blue-400 text-lg">✓</span> Seguro</span>
                <span className="flex items-center gap-1.5"><span className="text-blue-400 text-lg">✓</span> Rápido</span>
                <span className="flex items-center gap-1.5"><span className="text-blue-400 text-lg">✓</span> Confiable</span>
                <span className="flex items-center gap-1.5"><span className="text-blue-400 text-lg">✓</span> Digital</span>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div 
          className="border border-slate-100 rounded-2xl overflow-hidden shadow-lg mb-12" 
          style={{ background: "#fafcff" }}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="text-center py-8 px-6 bg-white border-b border-slate-100">
            <h2 className="font-black text-3xl tracking-tight" style={{ color: "#1d3a7a" }}>REQUERIMIENTOS TÉCNICOS</h2>
            <p className="text-sm font-medium mt-2 text-slate-500 max-w-xl mx-auto">Infraestructura y condiciones necesarias para garantizar un sistema educativo en línea eficiente, seguro y escalable.</p>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="flex bg-white border border-blue-100 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-blue-600 text-white w-14 flex items-center justify-center font-black text-2xl">1</div>
                <div className="p-5 flex-1">
                  <h3 className="font-bold text-sm text-blue-900 mb-2 uppercase">Infraestructura de Servidores</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">Garantizar disponibilidad 24/7, con capacidad de escalar según el número de estudiantes.</p>
                </div>
              </div>
              <div className="flex bg-white border border-green-100 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-green-500 text-white w-14 flex items-center justify-center font-black text-2xl">2</div>
                <div className="p-5 flex-1">
                  <h3 className="font-bold text-sm text-green-900 mb-2 uppercase">Conectividad Estable</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">Ancho de banda suficiente para soportar transmisiones de video, cuestionarios interactivos y descargas de materiales.</p>
                </div>
              </div>
              <div className="flex bg-white border border-purple-100 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-purple-600 text-white w-14 flex items-center justify-center font-black text-2xl">3</div>
                <div className="p-5 flex-1">
                  <h3 className="font-bold text-sm text-purple-900 mb-2 uppercase">Seguridad Informática</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">Certificados SSL, firewalls, copias de seguridad automáticas y protección contra accesos no autorizados.</p>
                </div>
              </div>
              <div className="flex bg-white border border-orange-100 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-orange-500 text-white w-14 flex items-center justify-center font-black text-2xl">4</div>
                <div className="p-5 flex-1">
                  <h3 className="font-bold text-sm text-orange-900 mb-2 uppercase">Compatibilidad Multiplataforma</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">Que el sistema funcione en PC, tablets y móviles, con navegadores comunes (Chrome, Edge, Safari).</p>
                </div>
              </div>
            </div>
            <div className="rounded-xl p-6 flex flex-col items-center justify-center text-center" style={{ background: "#0b1e4d" }}>
              <div className="flex flex-wrap items-center justify-center gap-6 text-[10px] font-bold text-white mb-4 uppercase tracking-wider">
                <span className="flex items-center gap-2"><span className="text-blue-400 text-lg">✓</span> Disponibilidad continua 24/7</span>
                <span className="flex items-center gap-2"><span className="text-green-400 text-lg">✓</span> Escalabilidad según demanda</span>
                <span className="flex items-center gap-2"><span className="text-purple-400 text-lg">✓</span> Protección de datos y continuidad</span>
                <span className="flex items-center gap-2"><span className="text-orange-400 text-lg">✓</span> Experiencia óptima</span>
              </div>
              <p className="text-yellow-400 font-bold text-xs uppercase tracking-widest border-t border-blue-800 pt-4 w-full">Tecnología confiable, educación sin límites</p>
            </div>
          </div>
        </motion.div>

        <motion.div 
          className="border border-slate-100 rounded-2xl overflow-hidden shadow-lg mb-12" 
          style={{ background: "#fff" }}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="text-center py-8 px-6 bg-slate-50 border-b border-slate-100 flex flex-col items-center">
            <h2 className="font-black text-3xl tracking-tight" style={{ color: "#1d3a7a" }}>CARACTERÍSTICAS DE LA PLATAFORMA</h2>
            <p className="text-sm font-bold mt-2 text-blue-600 uppercase tracking-widest">E-learning</p>
          </div>
          <div className="p-8 max-w-3xl mx-auto flex flex-col gap-4">
            {[
              { num: "01", col: "#1565c0", t: "Plataforma LMS", sub: "(Learning Management System)", d: "Moodle, Canvas o un desarrollo propio que permita gestionar cursos, usuarios, evaluaciones y certificados." },
              { num: "02", col: "#2e7d32", t: "Integración Multimedia", sub: "", d: "Soporte para videos, podcasts, infografías y simulaciones interactivas." },
              { num: "03", col: "#6a1b9a", t: "Analítica de Aprendizaje", sub: "", d: "Paneles que midan progreso, participación y resultados de los estudiantes." },
              { num: "04", col: "#ef6c00", t: "Automatización de Certificados", sub: "", d: "Emisión digital validada con código QR o firma electrónica." },
              { num: "05", col: "#00838f", t: "Soporte de Accesibilidad", sub: "", d: "Cumplimiento de estándares normativos para estudiantes con necesidades especiales." }
            ].map(item => (
              <div key={item.num} className="flex bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="w-16 flex items-center justify-center text-white font-black text-2xl" style={{ background: item.col }}>{item.num}</div>
                <div className="p-5 flex-1">
                  <h3 className="font-bold text-sm uppercase" style={{ color: item.col }}>{item.t}</h3>
                  {item.sub && <p className="text-[10px] font-bold text-slate-400 mb-1">{item.sub}</p>}
                  <p className="text-xs text-slate-600 mt-1">{item.d}</p>
                </div>
              </div>
            ))}
            <div className="mt-4 rounded-xl p-5 text-center" style={{ background: "#0b1e4d" }}>
              <p className="text-yellow-400 font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2">
                <span className="bg-yellow-400 text-blue-900 rounded-full w-5 h-5 flex items-center justify-center">✓</span> 
                Tecnología que potencia el aprendizaje, innovación que transforma futuros.
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div 
          className="border border-slate-100 rounded-2xl overflow-hidden shadow-lg" 
          style={{ background: "#fafcff" }}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="text-center py-8 px-6 bg-white border-b border-slate-100 flex flex-col items-center">
            <h2 className="font-black text-3xl tracking-tight" style={{ color: "#1d3a7a" }}>REQUERIMIENTOS DIGITALES</h2>
            <p className="text-sm font-bold mt-2 text-purple-600 uppercase tracking-widest">Marketing Digital y presencia en E-Market</p>
          </div>
          <div className="p-8 max-w-3xl mx-auto flex flex-col gap-4">
            {[
              { num: "01", col: "#1976d2", t: "Diseño Instruccional Estructurado", d: "Guías de aprendizaje con resultados, conceptualización, ejercicios, profundización y cuestionarios." },
              { num: "02", col: "#388e3c", t: "Biblioteca Digital", d: "Repositorio de lecturas, guías, plantillas y recursos complementarios." },
              { num: "03", col: "#7b1fa2", t: "Interactividad", d: "Cuestionarios con retroalimentación inmediata, foros, chats y actividades colaborativas." },
              { num: "04", col: "#f57c00", t: "Marketing Digital Educativo", d: "Piezas gráficas, videos promocionales y presencia en redes sociales para atraer estudiantes." },
              { num: "05", col: "#0288d1", t: "Soporte Técnico y Pedagógico en Línea", d: "Canales de ayuda (chat, correo, videollamadas) para resolver dudas rápidamente." }
            ].map(item => (
              <div key={item.num} className="flex bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="w-16 flex items-center justify-center text-white font-black text-2xl" style={{ background: item.col }}>{item.num}</div>
                <div className="p-5 flex-1">
                  <h3 className="font-bold text-sm uppercase" style={{ color: item.col }}>{item.t}</h3>
                  <p className="text-xs text-slate-600 mt-1">{item.d}</p>
                </div>
              </div>
            ))}
            <div className="mt-4 rounded-xl p-5 text-center" style={{ background: "#0b1e4d" }}>
              <p className="text-yellow-400 font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2">
                <span className="bg-yellow-400 text-blue-900 rounded-full w-5 h-5 flex items-center justify-center">✓</span> 
                Herramientas digitales que inspiran, conectan y transforman el aprendizaje.
              </p>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}

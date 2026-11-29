import { motion } from "motion/react";
import { useState } from "react";

function Contacto() {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [mensaje, setMensaje] = useState("");

  return (
    <section className="py-24 px-6 max-w-6xl mx-auto" style={{ minHeight: "100vh" }}>
      <motion.div
        className="mb-20 text-center"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <h1 className="text-5xl md:text-6xl font-black mb-6 tracking-tight text-white">
          Estamos para <span style={{ color: "#f5c800" }}>Escucharte</span>
        </h1>
        <p className="text-xl md:text-2xl text-slate-400 max-w-3xl mx-auto leading-relaxed font-medium">
          ¿Tienes dudas sobre los cursos, certificados o necesitas soporte técnico? Escríbenos y nuestro equipo te responderá lo antes posible.
        </p>
      </motion.div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <motion.div
          className="p-10 md:p-12 rounded-[2rem] border border-slate-700/50 shadow-2xl backdrop-blur-md"
          style={{ background: "linear-gradient(145deg, rgba(30,41,59,0.8) 0%, rgba(15,23,42,0.95) 100%)" }}
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        >
          <form className="flex flex-col gap-8" onSubmit={async (e) => {
            e.preventDefault();
            if(!nombre || !correo || !mensaje) return alert("Por favor completa todos los campos.");
            
            const btn = e.target.querySelector("button[type='submit']");
            const originalText = btn.innerText;
            btn.innerText = "Enviando...";
            btn.disabled = true;

            try {
              const res = await fetch("https://formsubmit.co/ajax/anbarrios793@gmail.com", {
                method: "POST",
                headers: { 
                  "Content-Type": "application/json",
                  "Accept": "application/json"
                },
                body: JSON.stringify({
                  _subject: `Nuevo mensaje de ${nombre} - System Center`,
                  Nombre: nombre,
                  Correo: correo,
                  Mensaje: mensaje,
                  _template: "table"
                })
              });

              if(res.ok) {
                alert("¡Mensaje enviado exitosamente! Te responderemos pronto.");
                setNombre("");
                setCorreo("");
                setMensaje("");
              } else {
                throw new Error("Error en el servidor");
              }
            } catch {
              alert("Hubo un error al enviar el mensaje. Intenta nuevamente.");
            } finally {
              btn.innerText = originalText;
              btn.disabled = false;
            }
          }}>
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.25 }}>
              <label className="block text-sm font-black mb-3 uppercase tracking-wider text-slate-300">Nombre completo</label>
              <input type="text" name="name" className="w-full px-5 py-4 text-lg rounded-2xl border-2 border-slate-600 bg-slate-900/50 text-white placeholder-slate-500 focus:outline-none focus:border-[#f5c800] transition-colors shadow-inner" 
                placeholder="Escribe tu nombre" required value={nombre} onChange={e => setNombre(e.target.value)} />
            </motion.div>
            
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.35 }}>
              <label className="block text-sm font-black mb-3 uppercase tracking-wider text-slate-300">Correo electrónico</label>
              <input type="email" name="email" className="w-full px-5 py-4 text-lg rounded-2xl border-2 border-slate-600 bg-slate-900/50 text-white placeholder-slate-500 focus:outline-none focus:border-[#f5c800] transition-colors shadow-inner" 
                placeholder="tu@correo.com" required value={correo} onChange={e => setCorreo(e.target.value)} />
            </motion.div>
            
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.45 }}>
              <label className="block text-sm font-black mb-3 uppercase tracking-wider text-slate-300">Mensaje</label>
              <textarea rows="5" className="w-full px-5 py-4 text-lg rounded-2xl border-2 border-slate-600 bg-slate-900/50 text-white placeholder-slate-500 focus:outline-none focus:border-[#f5c800] transition-colors resize-none shadow-inner" 
                placeholder="¿En qué te podemos ayudar?" required value={mensaje} onChange={e => setMensaje(e.target.value)}></textarea>
            </motion.div>
            
            <motion.button
              type="submit"
              className="text-lg font-black py-5 rounded-2xl transition-all uppercase tracking-widest shadow-[0_0_20px_rgba(245,200,0,0.3)] hover:shadow-[0_0_30px_rgba(245,200,0,0.5)] hover:scale-[1.02] active:scale-95"
              style={{ background: "#f5c800", color: "#0f172a" }}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.55 }}
            >
              Enviar Mensaje
            </motion.button>
          </form>
        </motion.div>
        
        <motion.div
          className="flex flex-col justify-center gap-10 p-6 lg:p-12"
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          {[
            {
              title: "Información de Contacto",
              lines: ["jeiner.campo@gmail.com", "(+57) 301 217 7020"],
            },
            {
              title: "Sede Principal",
              lines: ["Calle 16A #12-36 Barrio Loperena", "Valledupar, Colombia"],
              sub: "Nuestros certificados digitales tienen validez en todo el territorio nacional.",
            },
            {
              title: "Horario de Soporte",
              lines: ["Lunes a Viernes: 8:00 AM - 6:00 PM"],
            },
          ].map((block, i) => (
            <motion.div
              key={block.title}
              className="p-6 rounded-2xl border border-slate-700/50 bg-slate-800/40 backdrop-blur-sm hover:bg-slate-800/60 transition-colors"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 + i * 0.1 }}
            >
              <h3 className="font-black uppercase tracking-widest mb-3 text-sm text-[#f5c800]">{block.title}</h3>
              {block.lines.map((line) => (
                <p key={line} className="text-xl md:text-2xl font-bold mb-1 text-white">{line}</p>
              ))}
              {block.sub && <p className="text-slate-400 mt-2 text-base md:text-lg font-medium">{block.sub}</p>}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export default Contacto;

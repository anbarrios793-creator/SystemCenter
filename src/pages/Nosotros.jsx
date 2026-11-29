import { motion } from "motion/react";

function Nosotros() {
  return (
    <section className="py-24 px-6 max-w-5xl mx-auto text-center" style={{ minHeight: "100vh" }}>
      <div className="mb-16">
        <motion.h1
          className="text-5xl md:text-7xl font-black mb-6 tracking-tight text-white"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          Nuestra <span style={{ color: "#f5c800" }}>Historia</span>
        </motion.h1>
        <motion.div
          className="w-24 h-1.5 mx-auto rounded-full mb-12 shadow-[0_0_15px_rgba(245,200,0,0.6)]"
          style={{ background: "#f5c800" }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        ></motion.div>
      </div>
      
      <div className="space-y-8 text-xl md:text-2xl leading-relaxed text-left max-w-4xl mx-auto font-medium text-slate-300">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          En <strong className="text-white font-black">System Center</strong>, creemos que la educación es la herramienta más poderosa para transformar vidas. Desde nuestros inicios en Valledupar, nuestra misión ha sido democratizar el acceso al conocimiento especializado y de alta calidad.
        </motion.p>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          Hemos crecido de ser una pequeña institución local a una plataforma digital que ofrece capacitación en tecnología, marketing, contabilidad y más, convirtiéndonos en el aliado estratégico para miles de profesionales y empresas en toda Colombia.
        </motion.p>
        <motion.div
          className="p-10 rounded-3xl border border-slate-700/50 shadow-2xl my-12 backdrop-blur-sm"
          style={{ background: "linear-gradient(145deg, rgba(30,41,59,0.7) 0%, rgba(15,23,42,0.9) 100%)" }}
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          <h3 className="text-3xl font-black mb-6 uppercase tracking-wide text-white">Nuestra <span style={{ color: "#f5c800" }}>Visión</span></h3>
          <p className="text-xl md:text-2xl leading-relaxed font-semibold text-slate-200">
            Ser la plataforma líder en formación para el trabajo en el mundo hispanohablante, garantizando que cualquier persona pueda aprender gratis y certificar sus conocimientos de forma rápida, segura y accesible.
          </p>
        </motion.div>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          Trabajamos incansablemente para garantizar contenidos actualizados, una plataforma robusta y la mejor experiencia de aprendizaje para que tu certificación oficial esté siempre a un clic de distancia.
        </motion.p>
      </div>
    </section>
  );
}

export default Nosotros;

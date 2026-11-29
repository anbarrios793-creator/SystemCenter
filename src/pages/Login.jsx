import { useState, useContext, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { signInWithEmailAndPassword, signInWithPopup, sendPasswordResetEmail } from "firebase/auth";
import { auth, googleProvider } from "../firebase/config";
import { AppContext } from "../context/Context";
import { saveUserProfile, getUserProfile } from "../firebase/usersService";

function Login() {
  const { user } = useContext(AppContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const [resetError, setResetError] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate(user.isAdmin ? "/admin" : "/", { replace: true });
    }
  }, [user, navigate]);

  if (user) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Por favor completa todos los campos"); return; }
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      switch (err.code) {
        case "auth/user-not-found": setError("No existe una cuenta con este correo."); break;
        case "auth/wrong-password":
        case "auth/invalid-credential": setError("Contraseña incorrecta. Inténtalo de nuevo."); break;
        case "auth/invalid-email": setError("Formato de correo inválido."); break;
        case "auth/too-many-requests": setError("Demasiados intentos. Intenta más tarde."); break;
        default: setError("Error al iniciar sesión. Verifica tus credenciales.");
      }
    } finally { setLoading(false); }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setGoogleLoading(true);
    try {
      googleProvider.setCustomParameters({ prompt: "select_account" });
      const { user: firebaseUser } = await signInWithPopup(auth, googleProvider);
      
      const existingProfile = await getUserProfile(firebaseUser.uid);
      if (!existingProfile) {
        await saveUserProfile(firebaseUser.uid, {
          email: firebaseUser.email,
          nombres: firebaseUser.displayName ? firebaseUser.displayName.split(" ")[0] : "",
          apellidos: firebaseUser.displayName ? firebaseUser.displayName.split(" ").slice(1).join(" ") : "",
          authProvider: "google",
          tipoDocumento: "",
          numeroDocumento: "",
          telefono: "",
          ciudad: "",
          genero: ""
        });
      }
    } catch (err) {
      if (err.code !== "auth/popup-closed-by-user") {
        setError("Error al iniciar sesión con Google. Inténtalo de nuevo.");
      }
    } finally { setGoogleLoading(false); }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setResetError("");
    setResetMessage("");
    if (!resetEmail) { setResetError("Ingresa tu correo electrónico."); return; }
    setResetLoading(true);
    try {
      const actionCodeSettings = {
        url: window.location.origin + "/login",
        handleCodeInApp: false
      };
      await sendPasswordResetEmail(auth, resetEmail, actionCodeSettings);
      setResetMessage("¡Correo enviado! Revisa tu bandeja de entrada y la carpeta de spam/correo no deseado para restablecer tu contraseña.");
    } catch (err) {
      console.error("Password reset error:", err.code, err.message);
      switch (err.code) {
        case "auth/user-not-found": setResetError("No existe una cuenta registrada con este correo."); break;
        case "auth/invalid-email": setResetError("Formato de correo inválido."); break;
        case "auth/too-many-requests": setResetError("Demasiados intentos. Espera unos minutos e intenta de nuevo."); break;
        case "auth/missing-email": setResetError("Por favor ingresa un correo electrónico."); break;
        default: setResetError(`Error: ${err.message || "No se pudo enviar el correo. Inténtalo de nuevo."}`);
      }
    } finally { setResetLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{ background: "linear-gradient(135deg, #0b1e4d 0%, #1d3a7a 50%, #0b2061 100%)" }}>
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-15" style={{ background: "radial-gradient(circle, #f5c800, transparent 70%)" }} />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full opacity-10" style={{ background: "radial-gradient(circle, #3b82f6, transparent 70%)" }} />
      </div>

      <motion.div
        className="relative w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 rounded-[2rem] overflow-hidden shadow-2xl"
        style={{ boxShadow: "0 25px 80px rgba(0,0,0,0.5)" }}
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden" style={{ background: "linear-gradient(160deg, #0b1e4d, #1d3a7a)" }}>
          <div className="absolute inset-0 opacity-5" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }} />
          
          <div className="relative z-10 notranslate" translate="no">
            <div className="flex items-center gap-3 mb-16">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-xl shadow-lg relative overflow-hidden"
                style={{ background: "linear-gradient(135deg, #f5c800, #ffea00)", color: "#0b2061", border: "1px solid rgba(255,255,255,0.4)" }}>
                <div className="absolute inset-0 opacity-30 bg-white" style={{ clipPath: "polygon(0 0, 100% 0, 100% 30%, 0 70%)" }}></div>
                SC
              </div>
              <span className="text-white font-black text-2xl tracking-tight">System<span style={{ color: "#f5c800" }}>Center</span></span>
            </div>
            
            <h2 className="text-4xl font-black text-white leading-tight mb-6">
              Tu plataforma de<br />
              <span style={{ color: "#f5c800" }}>formación profesional</span>
            </h2>
            <p className="text-blue-200/80 text-base leading-relaxed max-w-sm">
              Accede a cursos gratuitos, avanza a tu ritmo y obtén certificados que impulsan tu carrera profesional.
            </p>
          </div>

          <div className="relative z-10 flex flex-col gap-4">
            {[
              "Cursos 100% gratuitos",
              "Certificados verificables",
              "Acceso inmediato"
            ].map((text, i) => (
              <motion.div key={i} className="flex items-center gap-3 text-blue-100/70 text-sm"
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.15 }}>
                <span className="w-2 h-2 rounded-full bg-[#f5c800] flex-shrink-0"></span>
                <span>{text}</span>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-center p-8 md:p-12 lg:p-14" style={{ background: "#ffffff" }}>
          <div className="lg:hidden flex items-center gap-3 mb-10 notranslate" translate="no">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg shadow-md relative overflow-hidden"
              style={{ background: "linear-gradient(135deg, #f5c800, #ffea00)", color: "#0b2061", border: "1px solid rgba(0,0,0,0.1)" }}>
              <div className="absolute inset-0 opacity-30 bg-white" style={{ clipPath: "polygon(0 0, 100% 0, 100% 30%, 0 70%)" }}></div>
              SC
            </div>
            <span className="font-black text-xl" style={{ color: "#0b1e4d" }}>System<span style={{ color: "#f5c800" }}>Center</span></span>
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h1 className="text-2xl md:text-3xl font-black mb-2" style={{ color: "#0b1e4d" }}>Iniciar Sesión</h1>
            <p className="text-slate-500 text-sm mb-8">Ingresa tus credenciales para acceder a tu cuenta.</p>
          </motion.div>

          {error && (
            <motion.div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl mb-6 text-sm text-center font-medium"
              initial={{ opacity: 0, y: -10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}>
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Correo Electrónico</label>
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full px-5 py-4 bg-slate-50 text-slate-900 rounded-xl border border-slate-200 focus:border-[#1d3a7a] focus:ring-2 focus:ring-[#1d3a7a]/10 focus:outline-none transition-all text-sm"
                placeholder="tu@correo.com" required disabled={loading || googleLoading}
              />
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Contraseña</label>
                <button type="button" onClick={() => { setShowForgotPassword(true); setResetEmail(email); }}
                  className="text-xs font-bold text-[#1d3a7a] hover:text-[#f5c800] transition-colors cursor-pointer">
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
              <input
                type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full px-5 py-4 bg-slate-50 text-slate-900 rounded-xl border border-slate-200 focus:border-[#1d3a7a] focus:ring-2 focus:ring-[#1d3a7a]/10 focus:outline-none transition-all text-sm"
                placeholder="••••••••" required disabled={loading || googleLoading}
              />
            </motion.div>

            <motion.button
              type="submit"
              className="mt-1 font-bold py-4 rounded-xl transition-all text-sm uppercase tracking-wider disabled:opacity-50 shadow-lg"
              style={{ background: "#1d3a7a", color: "#fff", boxShadow: "0 8px 24px rgba(29,58,122,0.3)" }}
              initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
              whileHover={!loading ? { y: -2, boxShadow: "0 12px 32px rgba(29,58,122,0.4)" } : {}}
              whileTap={!loading ? { scale: 0.98 } : {}}
              disabled={loading || googleLoading}
            >
              {loading ? "Autenticando..." : "Iniciar Sesión"}
            </motion.button>
          </form>

          <div className="flex items-center gap-4 my-7">
            <div className="flex-1 h-px bg-slate-200"></div>
            <span className="text-slate-400 text-[11px] font-bold uppercase tracking-widest">o continúa con</span>
            <div className="flex-1 h-px bg-slate-200"></div>
          </div>

          <motion.button
            onClick={handleGoogleLogin}
            disabled={googleLoading || loading}
            className="w-full flex items-center justify-center gap-3 py-4 rounded-xl font-bold text-sm transition-all border border-slate-200 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-50"
            style={{ color: "#374151" }}
            initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
            whileHover={!googleLoading ? { y: -1 } : {}}
            whileTap={!googleLoading ? { scale: 0.98 } : {}}
          >
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.7 33.2 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 19.8-8 19.8-20 0-1.3-.1-2.7-.2-4z"/>
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.1 18.9 12 24 12c3.1 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.5 29.3 4 24 4 16.3 4 9.7 8.4 6.3 14.7z"/>
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.5 35.5 26.9 36 24 36c-5.2 0-9.7-2.8-11.3-7l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
              <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.9 2.4-2.5 4.4-4.6 5.8l6.2 5.2C40.8 35.5 44 30.2 44 24c0-1.3-.1-2.7-.4-4z"/>
            </svg>
            {googleLoading ? "Conectando..." : "Continuar con Google"}
          </motion.button>

          <motion.div className="text-center mt-8 pt-6 border-t border-slate-100"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.65 }}>
            <p className="text-slate-500 text-sm mb-3">
              ¿Eres estudiante nuevo?
            </p>
            <Link to="/registro"
              className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-bold text-sm transition-all hover:shadow-md"
              style={{ background: "#f5c800", color: "#0b1e4d" }}>
              Crear cuenta gratuita →
            </Link>
          </motion.div>
        </div>
      </motion.div>

      <AnimatePresence>
        {showForgotPassword && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center px-4"
            style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setShowForgotPassword(false)}
          >
            <motion.div
              className="w-full max-w-md bg-white rounded-2xl p-8 shadow-2xl"
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center mb-6">
                <h2 className="text-xl font-black" style={{ color: "#0b1e4d" }}>Recuperar Contraseña</h2>
                <p className="text-slate-500 text-sm mt-2">Ingresa tu correo y te enviaremos un enlace para restablecer tu contraseña.</p>
              </div>

              {resetMessage && (
                <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl mb-4 text-sm text-center font-medium">
                  {resetMessage}
                </div>
              )}
              {resetError && (
                <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl mb-4 text-sm text-center font-medium">
                  {resetError}
                </div>
              )}

              <form onSubmit={handleForgotPassword} className="flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Correo Electrónico</label>
                  <input
                    type="email" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)}
                    className="w-full px-5 py-4 bg-slate-50 text-slate-900 rounded-xl border border-slate-200 focus:border-[#1d3a7a] focus:ring-2 focus:ring-[#1d3a7a]/10 focus:outline-none transition-all text-sm"
                    placeholder="tu@correo.com" required autoFocus
                  />
                </div>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full font-bold py-4 rounded-xl transition-all text-sm uppercase tracking-wider disabled:opacity-50 shadow-lg"
                  style={{ background: "#1d3a7a", color: "#fff" }}
                >
                  {resetLoading ? "Enviando..." : "Enviar Enlace de Recuperación"}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowForgotPassword(false); setResetMessage(""); setResetError(""); }}
                  className="text-sm text-slate-500 hover:text-slate-700 font-semibold transition-colors cursor-pointer"
                >
                  ← Volver al inicio de sesión
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Login;

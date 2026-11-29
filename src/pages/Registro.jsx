import { useState, useContext, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import { createUserWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../firebase/config";
import { saveUserProfile, getUserProfile } from "../firebase/usersService";
import { AppContext } from "../context/Context";
import { enrollCourse } from "../firebase/certificadosService";
import toast from "react-hot-toast";

function Registro() {
  const { user } = useContext(AppContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const cursoId = searchParams.get("cursoId");
  
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const [profileData, setProfileData] = useState({
    nombres: "",
    apellidos: "",
    tipoDocumento: "Cédula de Ciudadanía",
    numeroDocumento: "",
    telefono: "",
    ciudad: "",
    genero: "Masculino",
    direccion: "",
    fechaNacimiento: ""
  });

  useEffect(() => {
    if (user) {
      navigate("/", { replace: true });
    }
  }, [user, navigate]);

  if (user) {
    return null;
  }

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password || !profileData.nombres || !profileData.apellidos || !profileData.numeroDocumento || !profileData.telefono || !profileData.ciudad) {
      setError("Por favor completa todos los campos obligatorios.");
      return;
    }

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    setLoading(true);
    toast.loading("Creando cuenta...", { id: "registro" });

    try {
      const { user: firebaseUser } = await createUserWithEmailAndPassword(auth, email, password);
      
      await saveUserProfile(firebaseUser.uid, {
        ...profileData,
        email: email,
        authProvider: "email"
      });

      if (cursoId) {
        await enrollCourse({ userId: email, courseId: Number(cursoId) });
        toast.success("¡Registro e inscripción exitosos!", { id: "registro" });
        navigate(`/cursos/${cursoId}`);
      } else {
        toast.success("¡Registro exitoso! Ya puedes inscribirte a los cursos.", { id: "registro" });
        navigate("/cursos");
      }
    } catch (err) {
      console.error(err);
      if (err.code === "auth/email-already-in-use") {
        setError("Este correo ya está registrado.");
      } else {
        setError("Error al registrarse. Intenta de nuevo.");
      }
      toast.error("Error en el registro", { id: "registro" });
    } finally {
      setLoading(false);
    }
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
      
      toast.success("Sesión iniciada con Google.", { id: "google-login" });
      if (cursoId) {
        navigate(`/cursos/${cursoId}`);
      } else {
        navigate("/cursos");
      }
    } catch (err) {
      if (err.code !== "auth/popup-closed-by-user") {
        setError("Error al iniciar sesión con Google.");
      }
    } finally { 
      setGoogleLoading(false); 
    }
  };

  return (
    <div className="flex items-center justify-center py-20 px-6 min-h-screen" style={{ background: "#f0f4ff" }}>
      <motion.div
        className="w-full max-w-3xl bg-white p-8 md:p-12 rounded-[2rem] shadow-2xl relative"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black mb-2 text-[#1d3a7a]">
            Crea tu cuenta de Estudiante
          </h1>
          <p className="text-slate-500 text-sm">
            Regístrate con tus datos personales completos para poder inscribirte a nuestros cursos gratuitos y obtener certificados.
          </p>
        </div>

        {error && (
          <motion.div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-sm text-center border border-red-200">
            {error}
          </motion.div>
        )}

        <form onSubmit={handleRegister} className="flex flex-col gap-6">
          
          <div className="bg-slate-50 p-6 md:p-8 rounded-2xl border border-slate-100">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Nombres *</label>
                <input type="text" value={profileData.nombres} onChange={(e) => setProfileData({...profileData, nombres: e.target.value})} required
                  className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none transition-all text-sm text-slate-900" placeholder="Ej: Juan Pablo" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Apellidos *</label>
                <input type="text" value={profileData.apellidos} onChange={(e) => setProfileData({...profileData, apellidos: e.target.value})} required
                  className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none transition-all text-sm text-slate-900" placeholder="Ej: Pérez Gómez" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Tipo de Documento *</label>
                <select value={profileData.tipoDocumento} onChange={(e) => setProfileData({...profileData, tipoDocumento: e.target.value})} required
                  className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none transition-all text-sm text-slate-900">
                  <option value="Tarjeta de Identidad">Tarjeta de Identidad</option>
                  <option value="Cédula de Ciudadanía">Cédula de Ciudadanía</option>
                  <option value="Cédula de Extranjería">Cédula de Extranjería</option>
                  <option value="Pasaporte">Pasaporte</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Número de Documento *</label>
                <input type="text" value={profileData.numeroDocumento} onChange={(e) => setProfileData({...profileData, numeroDocumento: e.target.value})} required
                  className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none transition-all text-sm text-slate-900" placeholder="Sin puntos ni comas" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Género *</label>
                <select value={profileData.genero} onChange={(e) => setProfileData({...profileData, genero: e.target.value})} required
                  className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none transition-all text-sm text-slate-900">
                  <option value="Masculino">Masculino</option>
                  <option value="Femenino">Femenino</option>
                  <option value="Otro">Otro</option>
                  <option value="Prefiero no decirlo">Prefiero no decirlo</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Teléfono *</label>
                <input type="tel" value={profileData.telefono} onChange={(e) => setProfileData({...profileData, telefono: e.target.value})} required
                  className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none transition-all text-sm text-slate-900" placeholder="Ej: 300 123 4567" />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Ciudad *</label>
                <input type="text" value={profileData.ciudad} onChange={(e) => setProfileData({...profileData, ciudad: e.target.value})} required
                  className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none transition-all text-sm text-slate-900" placeholder="Ej: Bogotá" />
              </div>

              <div className="md:col-span-2 mt-4 pt-4 border-t border-slate-200">
                <h3 className="text-xs font-black text-[#1d3a7a] mb-4 uppercase tracking-wider">Datos de Acceso</h3>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Correo Electrónico *</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                  className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none transition-all text-sm text-slate-900" placeholder="tu@correo.com" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Crea una Contraseña *</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6}
                  className="w-full px-4 py-3 bg-white rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none transition-all text-sm text-slate-900" placeholder="Mínimo 6 caracteres" />
              </div>
            </div>
          </div>

          <motion.button
            type="submit"
            className="w-full py-4 rounded-xl font-black text-base transition-all shadow-lg mt-2"
            style={{ background: "#f5c800", color: "#0b1e4d" }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={loading || googleLoading}
          >
            {loading ? "Registrando..." : "Completar Registro"}
          </motion.button>
        </form>

        <div className="flex items-center gap-4 my-8">
          <div className="flex-1 h-px bg-slate-200"></div>
          <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">o registrate con</span>
          <div className="flex-1 h-px bg-slate-200"></div>
        </div>

        <motion.button
          onClick={handleGoogleLogin}
          disabled={googleLoading || loading}
          className="w-full flex items-center justify-center gap-3 py-4 rounded-xl font-bold text-sm transition-all border border-slate-200 hover:bg-slate-50"
          style={{ color: "#1a1a1a" }}
          whileTap={{ scale: 0.98 }}
        >
          <svg width="20" height="20" viewBox="0 0 48 48">
            <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.7 33.2 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 19.8-8 19.8-20 0-1.3-.1-2.7-.2-4z"/>
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.1 18.9 12 24 12c3.1 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.5 29.3 4 24 4 16.3 4 9.7 8.4 6.3 14.7z"/>
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.5 35.5 26.9 36 24 36c-5.2 0-9.7-2.8-11.3-7l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
            <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.9 2.4-2.5 4.4-4.6 5.8l6.2 5.2C40.8 35.5 44 30.2 44 24c0-1.3-.1-2.7-.4-4z"/>
          </svg>
          {googleLoading ? "Conectando..." : "Google"}
        </motion.button>

        <div className="text-center mt-8">
          <p className="text-slate-500 text-sm">
            ¿Ya tienes una cuenta?{" "}
            <Link to="/login" className="font-bold text-[#1d3a7a] hover:underline">Inicia sesión aquí</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export default Registro;

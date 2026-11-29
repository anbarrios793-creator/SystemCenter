import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import { Toaster } from "react-hot-toast";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Nosotros from "./pages/Nosotros";
import Contacto from "./pages/Contacto";
import Admin from "./pages/Admin";
import Requerimientos from "./pages/Requerimientos";
import Registro from "./pages/Registro";
import CursosPage from "./pages/cursos/CursosPage";
import CursoDetalle from "./pages/cursos/CursoDetalle";
import MisCursos from "./pages/cursos/MisCursos";
import CertificadoPage from "./pages/cursos/CertificadoPage";
import PagoResultado from "./pages/cursos/PagoResultado";
import VerificarCertificado from "./pages/cursos/VerificarCertificado";
import UserDashboard from "./pages/cursos/UserDashboard";

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#1d3a7a', color: '#fff', border: '1px solid #f5c800' },
            success: { iconTheme: { primary: '#f5c800', secondary: '#1d3a7a' } },
          }}
        />
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />
            <Route path="/nosotros" element={<Nosotros />} />
            <Route path="/contacto" element={<Contacto />} />
            <Route path="/requerimientos" element={<Requerimientos />} />
            <Route path="/cursos" element={<CursosPage />} />
            <Route path="/cursos/:id" element={<CursoDetalle />} />
            <Route path="/mis-cursos" element={<MisCursos />} />
            <Route path="/certificado/:id" element={<CertificadoPage />} />
            <Route path="/pago/resultado" element={<PagoResultado />} />
            <Route path="/verificar" element={<VerificarCertificado />} />
            <Route path="/verificar/:codigo" element={<VerificarCertificado />} />
            <Route path="/dashboard" element={<UserDashboard />} />
          </Route>
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;

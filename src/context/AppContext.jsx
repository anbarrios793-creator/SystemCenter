import { useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebase/config";
import { getDoc, doc } from "firebase/firestore";
import { db } from "../firebase/config";
import { listenCursos, crearCurso, actualizarCurso, eliminarCurso } from "../firebase/cursosService";
import { AppContext } from "./Context";

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [cursosLoading, setCursosLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        let isAdmin = false;
        try {
          const adminDoc = await getDoc(doc(db, "admins", firebaseUser.email.toLowerCase()));
          isAdmin = adminDoc.exists();
        } catch (error) {
          console.error("Error verificando permisos de administrador:", error);
        }

        setUser({
          email: firebaseUser.email,
          name: firebaseUser.displayName || firebaseUser.email.split("@")[0],
          uid: firebaseUser.uid,
          isAdmin: isAdmin,
        });
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = listenCursos(
      (cursosCloud) => {
        setCourses(cursosCloud);
        setCursosLoading(false);
      },
      () => {
        setCursosLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const login = (userData) => setUser(userData);
  const logout = async () => {
    await signOut(auth);
    setUser(null);
    window.location.href = "/";
  };

  const agregarCurso = async (nuevoCurso) => {
    await crearCurso(nuevoCurso);
  };

  const editarCurso = async (firestoreId, datosActualizados) => {
    await actualizarCurso(firestoreId, datosActualizados);
  };

  const borrarCurso = async (firestoreId) => {
    await eliminarCurso(firestoreId);
  };

  return (
    <AppContext.Provider value={{
      user, login, logout, authLoading,
      courses, setCourses, cursosLoading,
      agregarCurso, editarCurso, borrarCurso,
    }}>
      {children}
    </AppContext.Provider>
  );
};

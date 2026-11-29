import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  onSnapshot,
} from "firebase/firestore";
import { db } from "./config";

const CURSOS_COL = "cursos";

export const listenCursos = (callback, onError) => {
  const q = query(collection(db, CURSOS_COL), orderBy("id"));
  return onSnapshot(
    q,
    (snap) => {
      const cursos = snap.docs.map(d => ({ firestoreId: d.id, ...d.data() }));
      callback(cursos);
    },
    (error) => {
      console.error("Error al cargar cursos desde Firestore:", error);
      if (onError) onError(error);
    }
  );
};

export const crearCurso = async (cursoData) => {
  const docRef = await addDoc(collection(db, CURSOS_COL), {
    ...cursoData,
    creadoEn: new Date().toISOString(),
  });
  return docRef.id;
};

export const actualizarCurso = async (firestoreId, cursoData) => {
  const ref = doc(db, CURSOS_COL, firestoreId);
  await updateDoc(ref, { ...cursoData, actualizadoEn: new Date().toISOString() });
};

export const eliminarCurso = async (firestoreId) => {
  await deleteDoc(doc(db, CURSOS_COL, firestoreId));
};



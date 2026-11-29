import { storage } from "./config";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";

const subirArchivo = (file, path, onProgress = () => {}) => {
  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, path);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      "state_changed",
      (snapshot) => {
        const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        onProgress(progress);
      },
      (error) => {
        console.error("Error al subir archivo:", error);
        reject(error);
      },
      async () => {
        const url = await getDownloadURL(uploadTask.snapshot.ref);
        resolve(url);
      }
    );
  });
};

export const subirImagenCurso = (file, cursoId, onProgress) => {
  const ext = file.name.split(".").pop();
  const path = `cursos/${cursoId}/portada.${ext}`;
  return subirArchivo(file, path, onProgress);
};

export const subirVideoModulo = (file, cursoId, moduloIdx, onProgress) => {
  const ext = file.name.split(".").pop();
  const path = `cursos/${cursoId}/modulos/video_${moduloIdx}.${ext}`;
  return subirArchivo(file, path, onProgress);
};

export const subirRecursoModulo = (file, cursoId, moduloIdx, onProgress) => {
  const ext = file.name.split(".").pop();
  const path = `cursos/${cursoId}/modulos/recursos_${moduloIdx}_${Date.now()}.${ext}`;
  return subirArchivo(file, path, onProgress);
};

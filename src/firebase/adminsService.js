import { collection, doc, getDocs, setDoc, deleteDoc } from "firebase/firestore";
import { db } from "./config";

export const getAllAdmins = async () => {
  try {
    const snap = await getDocs(collection(db, "admins"));
    return snap.docs.map(doc => doc.data());
  } catch (error) {
    console.error("Error getting all admins:", error);
    return [];
  }
};

export const addAdmin = async (email) => {
  if (!email) throw new Error("No email provided");
  const normalizedEmail = email.toLowerCase().trim();
  try {
    const adminRef = doc(db, "admins", normalizedEmail);
    await setDoc(adminRef, {
      email: normalizedEmail,
      role: "admin",
      createdAt: new Date().toISOString()
    });
    return true;
  } catch (error) {
    console.error("Error adding admin:", error);
    throw error;
  }
};

export const removeAdmin = async (email) => {
  if (!email) throw new Error("No email provided");
  const normalizedEmail = email.toLowerCase().trim();
  try {
    await deleteDoc(doc(db, "admins", normalizedEmail));
    return true;
  } catch (error) {
    console.error("Error removing admin:", error);
    throw error;
  }
};

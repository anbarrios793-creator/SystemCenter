import { collection, addDoc, getDocs, doc, getDoc, updateDoc, query, where } from "firebase/firestore";
import { db } from "./config";

const COLS = {
  ENROLLMENTS: "enrollments",
  CERT_REQUESTS: "certificateRequests",
  PAYMENTS: "payments",
  CERTIFICATES: "certificates"
};

const populateCourse = async (courseId) => {
  try {
    const q = query(collection(db, "cursos"), where("id", "==", Number(courseId)));
    const snap = await getDocs(q);
    if (!snap.empty) return { id: snap.docs[0].id, ...snap.docs[0].data() };
    
    const docRef = await getDoc(doc(db, "cursos", courseId));
    if (docRef.exists()) return { id: docRef.id, ...docRef.data() };
  } catch (e) {
    console.warn("No se pudo hidratar el curso:", e);
  }
  return { name: "Curso Desconocido" };
};

export const enrollCourse = async (vars) => {
  const enrollment = {
    userId: vars.userId,
    courseId: vars.courseId,
    status: 'ACTIVE',
    progressPercentage: 0,
    startedAt: new Date().toISOString()
  };
  const docRef = await addDoc(collection(db, COLS.ENROLLMENTS), enrollment);
  return { data: { enrollment_insert: { id: docRef.id } } };
};

export const getUserCourses = async (vars) => {
  const q = query(collection(db, COLS.ENROLLMENTS), where("userId", "==", vars.userId));
  const snap = await getDocs(q);
  
  const enrollments = [];
  for (const d of snap.docs) {
    const data = d.data();
    enrollments.push({
      id: d.id,
      ...data,
      course: await populateCourse(data.courseId)
    });
  }

  return { data: { enrollments } };
};

export const getAllEnrollmentsAdmin = async () => {
  const snap = await getDocs(collection(db, COLS.ENROLLMENTS));
  const enrollments = [];
  for (const d of snap.docs) {
    const data = d.data();
    enrollments.push({
      id: d.id,
      ...data,
      course: await populateCourse(data.courseId)
    });
  }
  return { data: { enrollments } };
};

export const updateProgress = async (vars) => {
  const q = query(collection(db, COLS.ENROLLMENTS), where("userId", "==", vars.userId));
  const snap = await getDocs(q);
  
  const targetDoc = snap.docs.find(d => String(d.data().courseId) === String(vars.courseId));
  if (targetDoc) {
    await updateDoc(doc(db, COLS.ENROLLMENTS, targetDoc.id), {
      progressPercentage: vars.progress
    });
    return { data: { enrollment_update: { id: targetDoc.id } } };
  }
  return { data: {} };
};

export const completeCourse = async (vars) => {
  const q = query(collection(db, COLS.ENROLLMENTS), where("userId", "==", vars.userId));
  const snap = await getDocs(q);
  
  const targetDoc = snap.docs.find(d => String(d.data().courseId) === String(vars.courseId));
  if (targetDoc) {
    await updateDoc(doc(db, COLS.ENROLLMENTS, targetDoc.id), {
      progressPercentage: 100,
      status: 'COMPLETED',
      completedAt: new Date().toISOString()
    });
    return { data: { enrollment_update: { id: targetDoc.id } } };
  }
  return { data: {} };
};

export const createCertificateRequest = async (vars) => {
  const req = {
    userId: vars.userId,
    courseId: vars.courseId,
    fullName: vars.fullName,
    identificationNumber: vars.identificationNumber,
    email: vars.email,
    amount: 1500,
    currency: "COP",
    status: "PENDING",
    createdAt: new Date().toISOString()
  };
  const docRef = await addDoc(collection(db, COLS.CERT_REQUESTS), req);
  return { data: { certificateRequest_insert: { ...req, id: docRef.id } } };
};

export const createPaymentIntent = async (vars) => {
  const pay = {
    certificateRequestId: vars.requestId,
    userId: vars.userId,
    courseId: vars.courseId,
    reference: vars.reference,
    amount: 1500,
    currency: "COP",
    status: "PENDING",
    createdAt: new Date().toISOString()
  };
  const docRef = await addDoc(collection(db, COLS.PAYMENTS), pay);
  return { data: { payment_insert: { ...pay, id: docRef.id } } };
};

export const getPaymentStatus = async (vars) => {
  const q = query(collection(db, COLS.PAYMENTS), where("reference", "==", vars.reference));
  const snap = await getDocs(q);
  
  if (!snap.empty) {
    return { data: { payments: [{ id: snap.docs[0].id, ...snap.docs[0].data() }] } };
  }
  return { data: { payments: [] } };
};

export const simulateWebhook = async (wompiId, reference, realAmountInCents, expectedStatus = "APPROVED") => {
  const qPay = query(collection(db, COLS.PAYMENTS), where("reference", "==", reference));
  const snapPay = await getDocs(qPay);
  
  if (snapPay.empty) throw new Error("Payment not found");
  
  const payDoc = snapPay.docs[0];
  const payData = payDoc.data();

  await updateDoc(doc(db, COLS.PAYMENTS, payDoc.id), {
    status: expectedStatus,
    providerTransactionId: wompiId
  });

  if (expectedStatus === "APPROVED") {
    const qReq = query(collection(db, COLS.CERT_REQUESTS), where("userId", "==", payData.userId), where("courseId", "==", payData.courseId));
    const snapReq = await getDocs(qReq);
    
    if (!snapReq.empty) {
      const reqData = snapReq.docs[0].data();
      const reqId = snapReq.docs[0].id;

      const qCert = query(collection(db, COLS.CERTIFICATES), where("certificateRequestId", "==", reqId));
      const snapCert = await getDocs(qCert);

      if (snapCert.empty) {
        const certCode = "SC-2026-" + Math.floor(Math.random() * 100000);
        await addDoc(collection(db, COLS.CERTIFICATES), {
          certificateRequestId: reqId,
          userId: payData.userId,
          courseId: payData.courseId,
          certificateCode: certCode,
          fullName: reqData.fullName,
          identificationNumber: reqData.identificationNumber,
          pdfUrl: "https://storage.googleapis.com/demo/cert.pdf",
          status: "VALID",
          issueDate: new Date().toISOString()
        });
      }
    }
  }
};

export const getUserCertificates = async (vars) => {
  const q = query(collection(db, COLS.CERTIFICATES), where("userId", "==", vars.userId), where("status", "==", "VALID"));
  const snap = await getDocs(q);
  
  const certificates = [];
  for (const d of snap.docs) {
    const data = d.data();
    certificates.push({
      id: d.id,
      ...data,
      course: await populateCourse(data.courseId)
    });
  }

  return { data: { certificates } };
};

export const verifyCertificateByCode = async (vars) => {
  const q = query(collection(db, COLS.CERTIFICATES), where("certificateCode", "==", vars.code), where("status", "==", "VALID"));
  const snap = await getDocs(q);
  
  if (!snap.empty) {
    const data = snap.docs[0].data();
    const cert = {
      id: snap.docs[0].id,
      ...data,
      course: await populateCourse(data.courseId)
    };
    return { data: { certificates: [cert] } };
  }
  return { data: { certificates: [] } };
};

export const getAllPaymentsAdmin = async () => {
  const snap = await getDocs(collection(db, COLS.PAYMENTS));
  const payments = [];
  
  for (const d of snap.docs) {
    const data = d.data();
    let requestData = {};
    let certificateData = null;
    
    if (data.certificateRequestId) {
      const reqRef = doc(db, COLS.CERT_REQUESTS, data.certificateRequestId);
      const reqSnap = await getDoc(reqRef);
      if (reqSnap.exists()) {
        requestData = reqSnap.data();
      }
      
      if (data.status === "APPROVED") {
        const qCert = query(collection(db, COLS.CERTIFICATES), where("certificateRequestId", "==", data.certificateRequestId));
        const snapCert = await getDocs(qCert);
        if (!snapCert.empty) {
          certificateData = snapCert.docs[0].data();
        }
      }
    }
    
    payments.push({
      id: d.id,
      ...data,
      studentName: requestData.fullName || data.userId,
      email: requestData.email || data.userId,
      identification: requestData.identificationNumber || "N/A",
      course: await populateCourse(data.courseId),
      certificate: certificateData
    });
  }
  
  payments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  return { data: { payments } };
};

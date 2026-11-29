import { jsPDF } from "jspdf";
import QRCode from "qrcode";

export const generarPDFCertificado = async (certificado, curso) => {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "letter",
  });

  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();

  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, W, H, "F");

  doc.setFillColor(252, 252, 250);
  doc.rect(5, 5, W - 10, H - 10, "F");

  const navyColor = [11, 30, 77];
  const goldColor = [197, 160, 89];

  doc.setDrawColor(...navyColor);
  doc.setLineWidth(3);
  doc.rect(12, 12, W - 24, H - 24);

  doc.setDrawColor(...goldColor);
  doc.setLineWidth(1);
  doc.rect(17, 17, W - 34, H - 34);

  doc.setDrawColor(...navyColor);
  doc.setLineWidth(0.3);
  doc.rect(19, 19, W - 38, H - 38);

  const drawCorner = (x, y, isRight, isBottom) => {
    doc.setDrawColor(...goldColor);
    doc.setLineWidth(0.5);
    const size = 15;
    const dx = isRight ? -1 : 1;
    const dy = isBottom ? -1 : 1;
    
    doc.setFillColor(...navyColor);
    doc.triangle(
      x, y, 
      x + (size * dx), y, 
      x, y + (size * dy), 
      "F"
    );
  };

  drawCorner(17, 17, false, false);
  drawCorner(W - 17, 17, true, false);
  drawCorner(17, H - 17, false, true);
  drawCorner(W - 17, H - 17, true, true);

  doc.setFillColor(...navyColor);
  doc.circle(W / 2, 38, 12, "F");
  
  doc.setDrawColor(...goldColor);
  doc.setLineWidth(0.8);
  doc.circle(W / 2, 38, 10, "S");

  doc.setTextColor(...goldColor);
  doc.setFont("times", "bold");
  doc.setFontSize(14);
  doc.text("SC", W / 2, 40, { align: "center" });

  doc.setTextColor(...navyColor);
  doc.setFontSize(26);
  doc.setFont("times", "bold");
  doc.text("SYSTEM CENTER", W / 2, 60, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text("Instituto Nacional de Educación para el Trabajo y Desarrollo Humano", W / 2, 66, { align: "center" });

  doc.setFont("times", "bolditalic");
  doc.setFontSize(36);
  doc.setTextColor(...goldColor);
  doc.text("Certificado de Aprobación", W / 2, 88, { align: "center" });

  doc.setFont("times", "italic");
  doc.setFontSize(14);
  doc.setTextColor(60, 60, 60);
  doc.text("Otorga el presente reconocimiento académico a:", W / 2, 106, { align: "center" });

  const studentName = certificado.fullName.toUpperCase();
  doc.setFont("times", "bold");
  doc.setFontSize(32);
  doc.setTextColor(...navyColor);
  doc.text(studentName, W / 2, 122, { align: "center" });

  const nameWidth = doc.getTextWidth(studentName);
  doc.setDrawColor(...goldColor);
  doc.setLineWidth(0.5);
  doc.line(W / 2 - (nameWidth / 2) - 10, 125, W / 2 + (nameWidth / 2) + 10, 125);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(80, 80, 80);
  doc.text(`Identificado(a) con documento No. ${certificado.identificationNumber}`, W / 2, 133, { align: "center" });

  doc.setFont("times", "italic");
  doc.setFontSize(15);
  doc.setTextColor(60, 60, 60);
  doc.text("Por haber cursado y aprobado satisfactoriamente los requisitos académicos del curso:", W / 2, 150, { align: "center" });

  doc.setFont("times", "bold");
  doc.setFontSize(22);
  doc.setTextColor(...navyColor);
  doc.text(`"${curso.nombre.toUpperCase()}"`, W / 2, 162, { align: "center" });

  const fecha = new Date(certificado.issueDate).toLocaleDateString("es-CO", {
    year: "numeric", month: "long", day: "numeric"
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(60, 60, 60);
  doc.text(`Intensidad horaria: ${curso.duracion}  •  Dada en Valledupar, Colombia, a los ${fecha}`, W / 2, 175, { align: "center" });

  const firmaY = 196;

  doc.setDrawColor(...navyColor);
  doc.setLineWidth(0.5);
  doc.line(W / 2 - 80, firmaY, W / 2 - 20, firmaY);
  
  doc.setFont("times", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...navyColor);
  doc.text("Director General", W / 2 - 50, firmaY + 6, { align: "center" });
  doc.setFont("times", "italic");
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text("System Center SAS", W / 2 - 50, firmaY + 11, { align: "center" });

  doc.setDrawColor(...navyColor);
  doc.setLineWidth(0.5);
  doc.line(W / 2 + 20, firmaY, W / 2 + 80, firmaY);

  doc.setFont("times", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...navyColor);
  doc.text("Coordinador Académico", W / 2 + 50, firmaY + 6, { align: "center" });
  doc.setFont("times", "italic");
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text("System Center SAS", W / 2 + 50, firmaY + 11, { align: "center" });

  try {
    const urlVerificacion = `${window.location.origin}/verificar/${certificado.certificateCode}`;
    const qrData = await QRCode.toDataURL(urlVerificacion, {
      margin: 0,
      width: 100,
      color: { dark: "#0b1e4d", light: "#ffffff" }
    });

    doc.addImage(qrData, "PNG", W - 45, H - 48, 22, 22);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(...navyColor);
    doc.text("VERIFICAR CERTIFICADO", W - 34, H - 22, { align: "center" });
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6);
    doc.setTextColor(100, 100, 100);
    doc.text(`Cód: ${certificado.certificateCode}`, W - 34, H - 19, { align: "center" });
  } catch (error) {
    console.error("Error generating QR for PDF", error);
  }

  doc.setFontSize(6);
  doc.setTextColor(150, 150, 150);
  doc.text(`Ref: SC-${certificado.id}`, 25, H - 20);

  doc.setFontSize(7);
  doc.setTextColor(120, 120, 120);
  doc.text("Documento emitido digitalmente por System Center SAS. Válido en todo el territorio nacional.", W / 2, H - 15, { align: "center" });

  return doc;
};

export const descargarPDFCertificado = async (certificado, curso) => {
  const doc = await generarPDFCertificado(certificado, curso);
  const safeCourseName = curso.nombre.replace(/[^a-zA-Z0-9]/g, "_");
  const safeStudentName = certificado.fullName.replace(/[^a-zA-Z0-9]/g, "_");
  doc.save(`Certificado_${safeCourseName}_${safeStudentName}.pdf`);
};

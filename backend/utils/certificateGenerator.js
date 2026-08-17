const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const qrcode = require('qrcode');

/**
 * Generates a premium landscape certificate PDF with an embedded verification QR code.
 * Includes both Mentor Signature and Administrator Signature areas.
 * @param {Object} data Certificate fields
 * @returns {Promise<string>} Output path
 */
const generateCertificatePDF = async ({
  studentName,
  registerNo,
  projectTitle,
  mentorName,
  adminName,
  academicYear,
  issueDate,
  verifyUrl,
  outputPath
}) => {
  // Ensure the directory exists
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // Generate QR Code Buffer
  const qrCodeBuffer = await qrcode.toBuffer(verifyUrl, {
    margin: 1,
    width: 100,
    color: {
      dark: '#1f2833',
      light: '#ffffff'
    }
  });

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      layout: 'landscape',
      size: 'A4',
      margin: 40
    });

    const writeStream = fs.createWriteStream(outputPath);
    doc.pipe(writeStream);

    const width = doc.page.width;
    const height = doc.page.height;

    // Draw Outer Border (Dark navy slate)
    doc.rect(20, 20, width - 40, height - 40)
       .lineWidth(3)
       .stroke('#1f2833');
       
    // Draw Inner Border (Gold accent)
    doc.rect(26, 26, width - 52, height - 52)
       .lineWidth(1)
       .stroke('#c5a059');

    // Draw Decorative Gold Corners
    doc.moveTo(35, 55).lineTo(35, 35).lineTo(55, 35).lineWidth(2).stroke('#c5a059');
    doc.moveTo(width - 35, 55).lineTo(width - 35, 35).lineTo(width - 55, 35).lineWidth(2).stroke('#c5a059');
    doc.moveTo(35, height - 55).lineTo(35, height - 35).lineTo(55, height - 35).lineWidth(2).stroke('#c5a059');
    doc.moveTo(width - 35, height - 55).lineTo(width - 35, height - 35).lineTo(width - 55, height - 35).lineWidth(2).stroke('#c5a059');

    // Header - Academic Institution
    doc.fillColor('#1f2833')
       .font('Helvetica-Bold')
       .fontSize(24)
       .text('NATIONAL ENGINEERING COLLEGE', 0, 70, { align: 'center' });

    doc.fillColor('#c5a059')
       .font('Helvetica')
       .fontSize(9)
       .text('AN AUTONOMOUS INSTITUTION | AFFILIATED TO ANNA UNIVERSITY', 0, 100, { align: 'center', characterSpacing: 1.5 });

    doc.moveTo(200, 118).lineTo(width - 200, 118).lineWidth(1).stroke('#c5a059');

    // Main Certificate Title
    doc.fillColor('#1f2833')
       .font('Helvetica-Bold')
       .fontSize(26)
       .text('PROJECT COMPLETION CERTIFICATE', 0, 135, { align: 'center' });

    // Certificate Body Text
    doc.fillColor('#5a6678')
       .font('Times-Italic')
       .fontSize(15)
       .text('This is to certify that student', 0, 185, { align: 'center' });

    doc.fillColor('#1f2833')
       .font('Helvetica-Bold')
       .fontSize(22)
       .text(studentName, 0, 210, { align: 'center' });

    doc.fillColor('#5a6678')
       .font('Helvetica')
       .fontSize(12)
       .text(`Register No: ${registerNo || 'N/A'}`, 0, 238, { align: 'center' });

    doc.fillColor('#5a6678')
       .font('Times-Italic')
       .fontSize(15)
       .text('has successfully completed the project work entitled', 0, 265, { align: 'center' });

    doc.fillColor('#1f2833')
       .font('Helvetica-Bold')
       .fontSize(18)
       .text(`"${projectTitle}"`, 60, 290, { align: 'center', width: width - 120 });

    doc.fillColor('#5a6678')
       .font('Times-Italic')
       .fontSize(15)
       .text('under the guidance of faculty mentor', 0, 345, { align: 'center' });

    doc.fillColor('#1f2833')
       .font('Helvetica-Bold')
       .fontSize(16)
       .text(mentorName, 0, 370, { align: 'center' });

    // Metadata Details Line
    doc.fillColor('#5a6678')
       .font('Helvetica')
       .fontSize(11)
       .text(`Academic Year: ${academicYear}    |    Project Status: Completed    |    Date: ${issueDate}`, 0, 410, { align: 'center' });

    // ─── Bottom Section: QR Code (left), Mentor Signature (center-left), Admin Signature (right) ───

    // QR Code on the Bottom-Left
    doc.image(qrCodeBuffer, 55, 450, { width: 80 });
    doc.fillColor('#5a6678')
       .font('Helvetica')
       .fontSize(7.5)
       .text('Scan to Verify Certificate', 55, 536, { width: 80, align: 'center' });

    // ─── Mentor Signature Area (Center-Left) ───
    // Mentor name as signature representation
    doc.fillColor('#1f2833')
       .font('Times-BoldItalic')
       .fontSize(14)
       .text(mentorName, 200, 492, { width: 140, align: 'center' });
    // Signature line
    doc.moveTo(200, 510).lineTo(340, 510).lineWidth(1.2).stroke('#1f2833');
    // Label
    doc.fillColor('#5a6678')
       .font('Helvetica')
       .fontSize(8.5)
       .text('Mentor Signature', 200, 515, { width: 140, align: 'center' });

    // ─── Administrator Signature Area (Bottom-Right) ───
    const resolvedAdminName = adminName || 'Administrator';
    // Admin name as signature representation
    doc.fillColor('#1f2833')
       .font('Times-BoldItalic')
       .fontSize(14)
       .text(resolvedAdminName, width - 230, 492, { width: 140, align: 'center' });
    // Signature line
    doc.moveTo(width - 230, 510).lineTo(width - 90, 510).lineWidth(1.2).stroke('#1f2833');
    // Label
    doc.fillColor('#5a6678')
       .font('Helvetica')
       .fontSize(8.5)
       .text('Administrator Signature', width - 230, 515, { width: 140, align: 'center' });

    doc.end();

    writeStream.on('finish', () => resolve(outputPath));
    writeStream.on('error', (err) => reject(err));
  });
};

module.exports = generateCertificatePDF;

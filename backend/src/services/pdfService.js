import PDFDocument from 'pdfkit';

export const generateVehicleCardPDF = (vehicle, user) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A6', margin: 20 });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Header
    doc.fontSize(16).fillColor('#1e40af').text('SmartTag Vehicle Card', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(10).fillColor('#666').text('AI-Powered Vehicle Communication', { align: 'center' });
    doc.moveDown(1);

    // Vehicle details
    doc.fontSize(12).fillColor('#000');
    doc.text(`Vehicle: ${vehicle.brand} ${vehicle.model}`);
    doc.text(`Number: ${vehicle.vehicleNumber}`);
    doc.text(`Color: ${vehicle.color}`);
    doc.text(`Type: ${vehicle.vehicleType}`);
    doc.text(`Fuel: ${vehicle.fuelType}`);
    doc.text(`Year: ${vehicle.registrationYear}`);
    doc.moveDown(0.5);
    doc.fontSize(14).fillColor('#1e40af').text(`SmartTag ID: ${vehicle.smartTagId}`, { align: 'center' });
    doc.moveDown(1);

    // Owner (partial)
    doc.fontSize(10).fillColor('#666');
    doc.text(`Owner: ${user.name}`);
    doc.text(`Registered: ${new Date(vehicle.createdAt).toLocaleDateString()}`);
    doc.moveDown(1);

    // Footer
    doc.fontSize(8).fillColor('#999');
    doc.text('Scan QR code or visit smarttag.app to contact owner anonymously.', { align: 'center' });
    doc.text(`Contact URL: ${process.env.CLIENT_URL}/contact/${vehicle.smartTagId}`, { align: 'center' });

    doc.end();
  });
};

export const generateCSV = (data, headers) => {
  const headerRow = headers.map((h) => h.label || h.key).join(',');
  const rows = data.map((row) =>
    headers.map((h) => {
      const val = row[h.key] ?? '';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    }).join(',')
  );
  return [headerRow, ...rows].join('\n');
};

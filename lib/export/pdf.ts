import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Appointment, Customer } from '@/types';

interface PDFHeaderOptions {
  title: string;
  subtitle?: string;
  businessName?: string;
}

function addHeader(doc: jsPDF, opts: PDFHeaderOptions) {
  doc.setFillColor(79, 70, 229);
  doc.rect(0, 0, 210, 25, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Navbat24', 14, 12);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(opts.businessName || 'Business Report', 14, 19);
  
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(opts.title, 14, 40);
  if (opts.subtitle) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 100, 100);
    doc.text(opts.subtitle, 14, 47);
  }
}

function addFooter(doc: jsPDF) {
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Generated ${new Date().toLocaleString('uz')} · Page ${i} of ${pages}`,
      14,
      290
    );
  }
}

export function exportAppointmentPDF(appointment: Appointment, customer?: Customer, serviceName?: string, employeeName?: string) {
  const doc = new jsPDF();
  addHeader(doc, { title: 'Appointment Confirmation', subtitle: appointment.appointmentNumber });
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Customer Information', 14, 60);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Name: ${customer?.displayName || 'N/A'}`, 14, 67);
  doc.text(`Phone: ${customer?.phone || 'N/A'}`, 14, 73);
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Appointment Details', 14, 90);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  
  const lines = [
    `Number: ${appointment.appointmentNumber}`,
    `Service: ${serviceName || appointment.serviceId}`,
    `Employee: ${employeeName || appointment.employeeId}`,
    `Date: ${new Date(appointment.startAt).toLocaleDateString('uz', { dateStyle: 'full' })}`,
    `Time: ${new Date(appointment.startAt).toLocaleTimeString('uz', { hour: '2-digit', minute: '2-digit' })} – ${new Date(appointment.endAt).toLocaleTimeString('uz', { hour: '2-digit', minute: '2-digit' })}`,
    `Status: ${appointment.status}`,
    `Price: ${appointment.quotedPriceSnapshot.toLocaleString()} ${appointment.currency}`,
  ];
  
  lines.forEach((line, i) => doc.text(line, 14, 97 + i * 7));
  
  autoTable(doc, {
    startY: 160,
    head: [['Business', 'Demo Frontend', 'Contact', 'Local Data']],
    body: [['Nova Service Center', 'No backend required', 'Local only', 'IndexedDB']],
    theme: 'grid',
    styles: { fontSize: 9 },
    headStyles: { fillColor: [79, 70, 229] },
  });
  
  addFooter(doc);
  doc.save(`appointment-${appointment.appointmentNumber}.pdf`);
}

export function exportAppointmentsListPDF(appointments: Appointment[], title: string) {
  const doc = new jsPDF('landscape');
  addHeader(doc, { title, subtitle: `${appointments.length} appointments` });
  
  autoTable(doc, {
    startY: 55,
    head: [['#', 'Date', 'Time', 'Status', 'Price', 'Currency']],
    body: appointments.map((a) => [
      a.appointmentNumber,
      new Date(a.startAt).toLocaleDateString('uz'),
      new Date(a.startAt).toLocaleTimeString('uz', { hour: '2-digit', minute: '2-digit' }),
      a.status,
      a.quotedPriceSnapshot.toLocaleString(),
      a.currency,
    ]),
    theme: 'striped',
    headStyles: { fillColor: [79, 70, 229], fontSize: 10 },
    styles: { fontSize: 9 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });
  
  addFooter(doc);
  doc.save(`${title.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportDailySchedulePDF(appointments: Appointment[], date: string) {
  const doc = new jsPDF();
  addHeader(doc, {
    title: 'Daily Schedule',
    subtitle: new Date(date).toLocaleDateString('uz', { dateStyle: 'full' }),
  });
  
  const sorted = [...appointments].sort((a, b) => a.startAt.localeCompare(b.startAt));
  
  autoTable(doc, {
    startY: 60,
    head: [['Time', 'Number', 'Status', 'Price']],
    body: sorted.map((a) => [
      `${new Date(a.startAt).toLocaleTimeString('uz', { hour: '2-digit', minute: '2-digit' })} – ${new Date(a.endAt).toLocaleTimeString('uz', { hour: '2-digit', minute: '2-digit' })}`,
      a.appointmentNumber,
      a.status,
      `${a.quotedPriceSnapshot.toLocaleString()} ${a.currency}`,
    ]),
    theme: 'striped',
    headStyles: { fillColor: [79, 70, 229] },
    styles: { fontSize: 9 },
  });
  
  addFooter(doc);
  doc.save(`schedule-${date}.pdf`);
}

export function exportCustomerHistoryPDF(customer: Customer, appointments: Appointment[]) {
  const doc = new jsPDF();
  addHeader(doc, { title: 'Customer History', subtitle: customer.displayName });
  
  doc.setFontSize(10);
  doc.text(`Phone: ${customer.phone || 'N/A'}`, 14, 60);
  doc.text(`Email: ${customer.email || 'N/A'}`, 14, 67);
  doc.text(`Joined: ${new Date(customer.createdAt).toLocaleDateString('uz')}`, 14, 74);
  
  autoTable(doc, {
    startY: 85,
    head: [['Date', 'Appointment', 'Status', 'Amount']],
    body: appointments.map((a) => [
      new Date(a.startAt).toLocaleDateString('uz'),
      a.appointmentNumber,
      a.status,
      `${a.quotedPriceSnapshot.toLocaleString()} ${a.currency}`,
    ]),
    theme: 'striped',
    headStyles: { fillColor: [79, 70, 229] },
    styles: { fontSize: 9 },
  });
  
  addFooter(doc);
  doc.save(`customer-${customer.displayName.replace(/\s+/g, '-')}.pdf`);
}

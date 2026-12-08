import ExcelJS from 'exceljs';
import type { Appointment, Customer, QueueTicket, Service, Employee, PaymentRecord } from '@/types';

interface XLSXOptions {
  filename: string;
  businessName?: string;
}

function applyHeaderStyle(row: ExcelJS.Row) {
  row.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
  row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } };
  row.alignment = { vertical: 'middle', horizontal: 'center' };
  row.height = 24;
}

function protectFormula(value: unknown): unknown {
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(value)) {
    return `'${value}`;
  }
  return value;
}

export async function exportXLSX(opts: XLSXOptions, data: {
  appointments?: Appointment[];
  customers?: Customer[];
  services?: Service[];
  employees?: Employee[];
  queueTickets?: QueueTicket[];
  payments?: PaymentRecord[];
}) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Navbat24';
  wb.created = new Date();

  // === SUMMARY SHEET ===
  const summary = wb.addWorksheet('Summary', { properties: { tabColor: { argb: 'FF4F46E5' } } });
  summary.columns = [{ width: 30 }, { width: 25 }];
  summary.addRow(['Navbat24 Export']).font = { bold: true, size: 16 };
  summary.addRow(['Business', opts.businessName || 'N/A']);
  summary.addRow(['Generated', new Date().toLocaleString('uz')]);
  summary.addRow([]);
  summary.addRow(['Entity', 'Count']).eachCell((c) => { c.font = { bold: true }; });
  summary.addRow(['Appointments', data.appointments?.length || 0]);
  summary.addRow(['Customers', data.customers?.length || 0]);
  summary.addRow(['Services', data.services?.length || 0]);
  summary.addRow(['Employees', data.employees?.length || 0]);
  summary.addRow(['Queue Tickets', data.queueTickets?.length || 0]);
  summary.addRow(['Payments', data.payments?.length || 0]);

  // === APPOINTMENTS ===
  if (data.appointments?.length) {
    const ws = wb.addWorksheet('Appointments');
    ws.columns = [
      { header: 'Number', key: 'num', width: 16 },
      { header: 'Date', key: 'date', width: 12 },
      { header: 'Time', key: 'time', width: 16 },
      { header: 'Status', key: 'status', width: 14 },
      { header: 'Employee', key: 'emp', width: 20 },
      { header: 'Service', key: 'srv', width: 22 },
      { header: 'Customer', key: 'cust', width: 22 },
      { header: 'Price', key: 'price', width: 14 },
      { header: 'Currency', key: 'currency', width: 10 },
      { header: 'Source', key: 'source', width: 14 },
    ];
    applyHeaderStyle(ws.getRow(1));
    ws.views = [{ state: 'frozen', ySplit: 1 }];
    ws.autoFilter = { from: 'A1', to: 'J1' };
    
    data.appointments.forEach((a) => {
      ws.addRow({
        num: protectFormula(a.appointmentNumber),
        date: new Date(a.startAt),
        time: `${new Date(a.startAt).toLocaleTimeString('uz', { hour: '2-digit', minute: '2-digit' })} – ${new Date(a.endAt).toLocaleTimeString('uz', { hour: '2-digit', minute: '2-digit' })}`,
        status: a.status,
        emp: protectFormula(a.employeeId),
        srv: protectFormula(a.serviceId),
        cust: protectFormula(a.customerId),
        price: a.quotedPriceSnapshot,
        currency: a.currency,
        source: a.bookingSource,
      });
    });
    
    ws.getColumn('date').numFmt = 'yyyy-mm-dd';
    ws.getColumn('price').numFmt = '#,##0';
  }

  // === CUSTOMERS ===
  if (data.customers?.length) {
    const ws = wb.addWorksheet('Customers');
    ws.columns = [
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Phone', key: 'phone', width: 18 },
      { header: 'Email', key: 'email', width: 28 },
      { header: 'Language', key: 'lang', width: 10 },
      { header: 'Active', key: 'active', width: 10 },
      { header: 'Created', key: 'created', width: 14 },
    ];
    applyHeaderStyle(ws.getRow(1));
    ws.views = [{ state: 'frozen', ySplit: 1 }];
    ws.autoFilter = { from: 'A1', to: 'F1' };
    data.customers.forEach((c) => {
      ws.addRow({
        name: protectFormula(c.displayName),
        phone: protectFormula(c.phone || ''),
        email: protectFormula(c.email || ''),
        lang: c.preferredLanguage,
        active: c.active ? 'Yes' : 'No',
        created: new Date(c.createdAt),
      });
    });
    ws.getColumn('created').numFmt = 'yyyy-mm-dd';
  }

  // === SERVICES ===
  if (data.services?.length) {
    const ws = wb.addWorksheet('Services');
    ws.columns = [
      { header: 'Name', key: 'name', width: 30 },
      { header: 'Duration (min)', key: 'dur', width: 14 },
      { header: 'Price', key: 'price', width: 14 },
      { header: 'Currency', key: 'cur', width: 10 },
      { header: 'Prep (min)', key: 'prep', width: 12 },
      { header: 'Cleanup (min)', key: 'clean', width: 12 },
      { header: 'Active', key: 'active', width: 10 },
    ];
    applyHeaderStyle(ws.getRow(1));
    ws.views = [{ state: 'frozen', ySplit: 1 }];
    data.services.forEach((s) => {
      ws.addRow({
        name: protectFormula(s.name),
        dur: s.durationMinutes,
        price: s.basePrice,
        cur: s.currency,
        prep: s.prepBuffer,
        clean: s.cleanupBuffer,
        active: s.active ? 'Yes' : 'No',
      });
    });
    ws.getColumn('price').numFmt = '#,##0';
  }

  // === EMPLOYEES ===
  if (data.employees?.length) {
    const ws = wb.addWorksheet('Employees');
    ws.columns = [
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Position', key: 'pos', width: 20 },
      { header: 'Services', key: 'svcs', width: 30 },
      { header: 'Active', key: 'active', width: 10 },
    ];
    applyHeaderStyle(ws.getRow(1));
    ws.views = [{ state: 'frozen', ySplit: 1 }];
    data.employees.forEach((e) => {
      ws.addRow({
        name: protectFormula(e.displayName),
        pos: protectFormula(e.position || ''),
        svcs: e.serviceIds.length,
        active: e.active ? 'Yes' : 'No',
      });
    });
  }

  // === QUEUE TICKETS ===
  if (data.queueTickets?.length) {
    const ws = wb.addWorksheet('Queue Tickets');
    ws.columns = [
      { header: 'Ticket', key: 'num', width: 12 },
      { header: 'Status', key: 'status', width: 14 },
      { header: 'Created', key: 'created', width: 20 },
      { header: 'Called', key: 'called', width: 20 },
      { header: 'Counter', key: 'counter', width: 14 },
    ];
    applyHeaderStyle(ws.getRow(1));
    ws.views = [{ state: 'frozen', ySplit: 1 }];
    data.queueTickets.forEach((t) => {
      ws.addRow({
        num: protectFormula(t.ticketNumber),
        status: t.status,
        created: new Date(t.createdAt),
        called: t.calledAt ? new Date(t.calledAt) : '',
        counter: protectFormula(t.counterId || ''),
      });
    });
    ws.getColumn('created').numFmt = 'yyyy-mm-dd hh:mm';
    ws.getColumn('called').numFmt = 'yyyy-mm-dd hh:mm';
  }

  // === PAYMENTS ===
  if (data.payments?.length) {
    const ws = wb.addWorksheet('Payments');
    ws.columns = [
      { header: 'Amount', key: 'amount', width: 14 },
      { header: 'Currency', key: 'cur', width: 10 },
      { header: 'Method', key: 'method', width: 14 },
      { header: 'Status', key: 'status', width: 12 },
      { header: 'Paid At', key: 'paid', width: 20 },
    ];
    applyHeaderStyle(ws.getRow(1));
    ws.views = [{ state: 'frozen', ySplit: 1 }];
    data.payments.forEach((p) => {
      ws.addRow({
        amount: p.amount,
        cur: p.currency,
        method: p.method,
        status: p.status,
        paid: new Date(p.paidAt),
      });
    });
    ws.getColumn('amount').numFmt = '#,##0';
    ws.getColumn('paid').numFmt = 'yyyy-mm-dd hh:mm';
  }

  // Save
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = opts.filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

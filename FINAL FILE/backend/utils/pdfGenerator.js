import PDFDocument from "pdfkit";

// ─── Colour Palette ──────────────────────────────────────────────────────────
const C = {
  primary:  "#1a237e",
  accent:   "#3949ab",
  light:    "#e8eaf6",
  text:     "#212121",
  muted:    "#757575",
  success:  "#2e7d32",
  danger:   "#c62828",
  white:    "#ffffff",
  row0:     "#f5f5f5",
  divider:  "#bdbdbd",
};

// ─── Shared helpers ───────────────────────────────────────────────────────────

/** Blue header band – returns the Y where body content should start */
function drawHeader(doc, title, subtitle) {
  const W = doc.page.width;

  // Background strip
  doc.rect(0, 0, W, 88).fill(C.primary);

  // Company name
  doc.fillColor(C.white).font("Helvetica-Bold").fontSize(20)
     .text("HR Management System", 40, 18, { lineBreak: false });

  // Document title
  doc.fillColor("#90caf9").font("Helvetica-Bold").fontSize(13)
     .text(title, 40, 46, { lineBreak: false });

  // Subtitle
  if (subtitle) {
    doc.fillColor("#bbdefb").font("Helvetica").fontSize(9)
       .text(subtitle, 40, 66, { lineBreak: false });
  }

  // Generated date (right-aligned)
  doc.fillColor("#bbdefb").font("Helvetica").fontSize(8)
     .text(`Generated: ${new Date().toLocaleString("en-IN")}`, 0, 70,
           { align: "right", width: W - 40 });

  return 100; // body starts at y=100
}

/** Dark footer strip fixed to the very bottom of the page */
function drawFooter(doc) {
  const W = doc.page.width;
  const H = doc.page.height;
  const footerY = H - 48;

  doc.rect(0, footerY, W, 48).fill(C.primary);

  doc.fillColor(C.white).font("Helvetica").fontSize(7.5)
     .text("This is a system-generated document. No signature required.",
           40, footerY + 10, { align: "center", width: W - 80 });

  doc.fillColor("#90caf9").font("Helvetica").fontSize(7.5)
     .text("HR Management System © 2025  |  Confidential",
           40, footerY + 27, { align: "center", width: W - 80 });
}

/** Coloured section-title bar */
function sectionBar(doc, label, y) {
  const W = doc.page.width;
  doc.rect(40, y, W - 80, 20).fill(C.light);
  doc.fillColor(C.primary).font("Helvetica-Bold").fontSize(9.5)
     .text(label, 50, y + 5, { lineBreak: false });
  return y + 20; // returns next Y
}

/** Thin horizontal rule */
function rule(doc, y) {
  doc.rect(40, y, doc.page.width - 80, 0.5).fill(C.divider);
  return y + 6;
}

/** Two-line label + bold value field at absolute position */
function field(doc, label, value, x, y, width) {
  doc.fillColor(C.muted).font("Helvetica").fontSize(8)
     .text(label, x, y, { lineBreak: false, width: width || 140 });
  doc.fillColor(C.text).font("Helvetica-Bold").fontSize(9)
     .text(String(value ?? "N/A"), x, y + 11, { lineBreak: false, width: width || 140 });
}


// ─── PAYSLIP ─────────────────────────────────────────────────────────────────

export const generatePayslipPDF = (record, res) => {
  const doc = new PDFDocument({ margin: 0, size: "A4", autoFirstPage: true });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=payslip_${record.emp_id}_${record.month_year || record.pay_date}.pdf`
  );
  doc.pipe(res);

  const W  = doc.page.width;   // 595.28
  const H  = doc.page.height;  // 841.89

  // ── Header ────────────────────────────────────────────────────────────────
  let y = drawHeader(doc, "SALARY PAYSLIP",
                     `Pay Period: ${record.month_year || record.pay_date}`);

  // ── Employee Info ─────────────────────────────────────────────────────────
  y = sectionBar(doc, "Employee Information", y + 6);
  y += 8;

  field(doc, "Employee ID",   record.emp_id,                  50,  y, 140);
  field(doc, "Employee Name", record.name,                    210, y, 160);
  field(doc, "Department",    record.department,              390, y, 160);
  y += 36;

  field(doc, "Designation",   record.designation,             50,  y, 140);
  field(doc, "Email",         record.email,                   210, y, 160);
  field(doc, "Pay Date",
    new Date(record.pay_date).toLocaleDateString("en-IN"),    390, y, 160);
  y += 38;

  y = rule(doc, y);

  // ── Earnings & Deductions ─────────────────────────────────────────────────
  y = sectionBar(doc, "Salary Breakdown", y + 2);
  y += 8;

  const basic      = parseFloat(record.basic_salary  || 0);
  const bonus      = parseFloat(record.bonus         || 0);
  const deductions = parseFloat(record.deductions    || 0);
  const totalEarn  = basic + bonus;
  const netSalary  = parseFloat(record.net_salary    || totalEarn - deductions);

  const col2 = W - 80; // right-column right-edge offset (used with align:right)

  // Earnings header
  doc.fillColor(C.success).font("Helvetica-Bold").fontSize(9)
     .text("EARNINGS", 50, y, { lineBreak: false });
  y += 14;

  // Basic Salary row
  doc.rect(50, y, W - 100, 18).fill(C.row0);
  doc.fillColor(C.text).font("Helvetica").fontSize(9)
     .text("Basic Salary",                50, y + 4, { lineBreak: false, width: 200 });
  doc.fillColor(C.success).font("Helvetica-Bold").fontSize(9)
     .text(`₹ ${basic.toFixed(2)}`,       50, y + 4, { align: "right", width: col2 });
  y += 18;

  // Bonus row
  doc.rect(50, y, W - 100, 18).fill(C.white);
  doc.fillColor(C.text).font("Helvetica").fontSize(9)
     .text("Bonus / Allowances",          50, y + 4, { lineBreak: false, width: 200 });
  doc.fillColor(C.success).font("Helvetica-Bold").fontSize(9)
     .text(`₹ ${bonus.toFixed(2)}`,       50, y + 4, { align: "right", width: col2 });
  y += 22;

  // Deductions header
  doc.fillColor(C.danger).font("Helvetica-Bold").fontSize(9)
     .text("DEDUCTIONS", 50, y, { lineBreak: false });
  y += 14;

  // Deductions row
  doc.rect(50, y, W - 100, 18).fill(C.row0);
  doc.fillColor(C.text).font("Helvetica").fontSize(9)
     .text("Total Deductions",            50, y + 4, { lineBreak: false, width: 200 });
  doc.fillColor(C.danger).font("Helvetica-Bold").fontSize(9)
     .text(`- ₹ ${deductions.toFixed(2)}`, 50, y + 4, { align: "right", width: col2 });
  y += 22;

  y = rule(doc, y + 2);

  // ── Summary Table ─────────────────────────────────────────────────────────
  y = sectionBar(doc, "Salary Summary", y + 2);
  y += 6;

  const summaryRows = [
    { label: "Basic Salary",                value: `₹ ${basic.toFixed(2)}`,       color: C.text    },
    { label: "Bonus / Allowances",           value: `₹ ${bonus.toFixed(2)}`,       color: C.success },
    { label: "Total Earnings (Basic+Bonus)", value: `₹ ${totalEarn.toFixed(2)}`,   color: C.success },
    { label: "Total Deductions",             value: `- ₹ ${deductions.toFixed(2)}`, color: C.danger },
  ];

  summaryRows.forEach((row, i) => {
    doc.rect(50, y, W - 100, 20).fill(i % 2 === 0 ? C.row0 : C.white);
    doc.fillColor(C.muted).font("Helvetica").fontSize(8.5)
       .text(row.label,  50, y + 5, { lineBreak: false, width: 280 });
    doc.fillColor(row.color).font("Helvetica-Bold").fontSize(8.5)
       .text(row.value,  50, y + 5, { align: "right", width: col2 });
    y += 20;
  });

  y += 8;

  // ── Net Salary Box ────────────────────────────────────────────────────────
  doc.rect(40, y, W - 80, 42).fill(C.primary);
  doc.fillColor(C.white).font("Helvetica-Bold").fontSize(11)
     .text("NET SALARY (Take Home)", 55, y + 10, { lineBreak: false });
  doc.fillColor("#90caf9").font("Helvetica-Bold").fontSize(16)
     .text(`₹ ${netSalary.toFixed(2)}`, 40, y + 10,
           { align: "right", width: W - 80 });
  y += 52;

  // ── Footer note ───────────────────────────────────────────────────────────
  doc.fillColor(C.muted).font("Helvetica").fontSize(7.5)
     .text("* This payslip is auto-generated. Please contact HR for any discrepancies.",
           50, y + 4, { lineBreak: false });

  drawFooter(doc);
  doc.end();
};


// ─── LEAVE RECEIPT ────────────────────────────────────────────────────────────

export const generateLeaveReceiptPDF = (record, res) => {
  const doc = new PDFDocument({ margin: 0, size: "A4", autoFirstPage: true });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=leave_receipt_${record.leave_id}.pdf`
  );
  doc.pipe(res);

  const W = doc.page.width;

  // ── Header ────────────────────────────────────────────────────────────────
  let y = drawHeader(doc, "LEAVE APPROVAL RECEIPT",
                     `Leave Request ID: #${record.leave_id}`);

  // ── Status Badge ──────────────────────────────────────────────────────────
  const statusColor = record.status === "Approved" ? C.success : C.danger;
  y += 8;
  doc.rect(40, y, W - 80, 32).fill(statusColor);
  doc.fillColor(C.white).font("Helvetica-Bold").fontSize(14)
     .text(record.status.toUpperCase(), 40, y + 8,
           { align: "center", width: W - 80 });
  y += 42;

  y = rule(doc, y);

  // ── Employee Details ──────────────────────────────────────────────────────
  y = sectionBar(doc, "Employee Details", y + 4);
  y += 10;

  field(doc, "Employee ID",   record.emp_id,   50,  y, 160);
  field(doc, "Employee Name", record.name,     260, y, 200);
  y += 38;

  y = rule(doc, y);

  // ── Leave Details ─────────────────────────────────────────────────────────
  y = sectionBar(doc, "Leave Details", y + 4);
  y += 10;

  const fromDate = new Date(record.from_date).toLocaleDateString("en-IN");
  const toDate   = new Date(record.to_date).toLocaleDateString("en-IN");
  const days     = Math.ceil(
    (new Date(record.to_date) - new Date(record.from_date)) / 86400000
  ) + 1;

  field(doc, "From Date",   fromDate,         50,  y, 140);
  field(doc, "To Date",     toDate,           220, y, 140);
  field(doc, "Total Days",  `${days} day(s)`, 390, y, 140);
  y += 38;

  // Reason value may be multi-line – measure & reserve enough space
  const reasonLabel = "Reason for Leave";
  doc.fillColor(C.muted).font("Helvetica").fontSize(8)
     .text(reasonLabel, 50, y, { lineBreak: false });
  y += 11;

  const reasonHeight = doc.heightOfString(record.reason, { width: W - 100, fontSize: 9 });
  doc.fillColor(C.text).font("Helvetica-Bold").fontSize(9)
     .text(record.reason, 50, y, { width: W - 100 });
  y += Math.max(reasonHeight + 4, 16);
  y += 14;

  y = rule(doc, y);

  // ── Approval Info ─────────────────────────────────────────────────────────
  y = sectionBar(doc, "Approval Information", y + 4);
  y += 10;

  const approvalDate = record.approval_date
    ? new Date(record.approval_date).toLocaleDateString("en-IN")
    : "N/A";
  const appliedOn = new Date(record.created_at).toLocaleDateString("en-IN");

  field(doc, "Approved By",    record.approved_by || "HR Admin", 50,  y, 160);
  field(doc, "Approval Date",  approvalDate,                     220, y, 140);
  field(doc, "Applied On",     appliedOn,                        390, y, 140);
  y += 40;

  // ── Signature Box ─────────────────────────────────────────────────────────
  const boxW = 150, boxH = 56;
  const boxX = W - 40 - boxW;

  doc.rect(boxX, y, boxW, boxH).stroke(C.primary);

  doc.fillColor(C.muted).font("Helvetica").fontSize(7.5)
     .text("Authorized Signature", boxX, y + 34,
           { align: "center", width: boxW });
  doc.fillColor(C.primary).font("Helvetica-Bold").fontSize(7.5)
     .text("HR Department", boxX, y + 45,
           { align: "center", width: boxW });

  // Office stamp-like circle
  doc
    .circle(boxX + boxW / 2, y + 18, 13)
    .stroke(C.accent);
  doc.fillColor(C.accent).font("Helvetica-Bold").fontSize(6)
     .text("OFFICIAL", boxX, y + 12, { align: "center", width: boxW });

  // Note on the left
  doc.fillColor(C.muted).font("Helvetica").fontSize(7.5)
     .text(
       "* This document serves as an official leave approval receipt.\n  Please retain for your records.",
       50, y + 14, { width: boxX - 60 }
     );

  drawFooter(doc);
  doc.end();
};

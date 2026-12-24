import { dateTimeLabel, naira } from "./format";
import { OUTCOME_LABELS, type Outcome, outcomeOf, titleFor } from "./transactions";
import type { Transaction } from "./types";

type Rgb = [number, number, number];

const INK: Rgb = [42, 26, 29];
const MUTED: Rgb = [111, 90, 92];
const BRAND: Rgb = [128, 0, 32];
const LINE: Rgb = [234, 217, 184];
const ZEBRA: Rgb = [255, 249, 238];
const WHITE: Rgb = [255, 255, 255];
const OUTCOME_INK: Record<Outcome, Rgb> = {
  success: [27, 116, 71],
  processing: [125, 83, 0],
  failed: [162, 56, 47],
  refunded: [36, 90, 138],
};

export type StatementInput = {
  name: string;
  email: string;
  periodLabel: string;
  items: Transaction[];
};

export function ngn(kobo: number) {
  return naira(kobo).replace("₦", "NGN ");
}

export function totalsFor(items: Transaction[]) {
  let moneyIn = 0;
  let moneyOut = 0;
  for (const t of items) {
    if (t.status !== "success") continue;
    if (t.type === "funding") moneyIn += t.amount;
    else moneyOut += t.amount;
  }
  return { moneyIn, moneyOut, count: items.length };
}

async function logoDataUrl() {
  const blob = await fetch("/brand/logo-on-light.png").then(res => res.blob());
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function buildStatementPdf({ name, email, periodLabel, items }: StatementInput) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "pt", format: "a4", compress: true });
  const width = pdf.internal.pageSize.getWidth();
  const height = pdf.internal.pageSize.getHeight();
  const margin = 40;
  const right = width - margin;
  const totals = totalsFor(items);

  const ink = (color: Rgb) => pdf.setTextColor(color[0], color[1], color[2]);
  const fill = (color: Rgb) => pdf.setFillColor(color[0], color[1], color[2]);
  const font = (size: number, style: "normal" | "bold" = "normal") => {
    pdf.setFont("helvetica", style);
    pdf.setFontSize(size);
  };
  const fit = (text: string, max: number) => String(pdf.splitTextToSize(text, max)[0] ?? "");

  const logo = await logoDataUrl().catch(() => null);
  if (logo) pdf.addImage(logo, "PNG", margin, margin - 6, 78, 35, "logo", "FAST");

  font(18, "bold");
  ink(INK);
  pdf.text("Account statement", right, margin + 8, { align: "right" });
  font(10);
  ink(MUTED);
  pdf.text(periodLabel, right, margin + 24, { align: "right" });

  let y = margin + 62;
  font(12, "bold");
  ink(INK);
  pdf.text(name, margin, y);
  font(10);
  ink(MUTED);
  pdf.text(email, margin, y + 15);
  pdf.text(`Generated ${dateTimeLabel(new Date().toISOString())}`, margin, y + 30);

  y += 52;
  const boxGap = 12;
  const boxWidth = (right - margin - boxGap * 2) / 3;
  const boxes: [string, string][] = [
    ["Money in", ngn(totals.moneyIn)],
    ["Money out", ngn(totals.moneyOut)],
    ["Transactions", String(totals.count)],
  ];
  boxes.forEach(([label, value], index) => {
    const x = margin + index * (boxWidth + boxGap);
    fill(ZEBRA);
    pdf.setDrawColor(LINE[0], LINE[1], LINE[2]);
    pdf.roundedRect(x, y, boxWidth, 52, 8, 8, "FD");
    font(9);
    ink(MUTED);
    pdf.text(label, x + 12, y + 19);
    font(13, "bold");
    ink(INK);
    pdf.text(value, x + 12, y + 38);
  });

  y += 76;
  const columns = { date: margin + 10, details: margin + 128, status: right - 175, amount: right - 10 };

  const header = () => {
    fill(BRAND);
    pdf.rect(margin, y, right - margin, 24, "F");
    font(9, "bold");
    ink(WHITE);
    pdf.text("DATE", columns.date, y + 15.5);
    pdf.text("DETAILS", columns.details, y + 15.5);
    pdf.text("STATUS", columns.status, y + 15.5);
    pdf.text("AMOUNT", columns.amount, y + 15.5, { align: "right" });
    y += 24;
  };

  header();

  if (items.length === 0) {
    font(10);
    ink(MUTED);
    pdf.text("No transactions in this period.", width / 2, y + 30, { align: "center" });
  }

  const rowHeight = 34;
  items.forEach((t, index) => {
    if (y + rowHeight > height - margin - 24) {
      pdf.addPage();
      y = margin;
      header();
    }
    if (index % 2 === 0) {
      fill(ZEBRA);
      pdf.rect(margin, y, right - margin, rowHeight, "F");
    }
    const outcome = outcomeOf(t);
    const sign = t.type === "funding" ? "+" : "-";

    font(9);
    ink(INK);
    pdf.text(fit(dateTimeLabel(t.created_at), 112), columns.date, y + 14);

    font(9.5, "bold");
    pdf.text(fit(titleFor(t), columns.status - columns.details - 12), columns.details, y + 14);
    font(8);
    ink(MUTED);
    const sub = [t.recipient, t.id].filter(Boolean).join("  ·  ");
    pdf.text(fit(sub, columns.status - columns.details - 12), columns.details, y + 26);

    font(9, "bold");
    ink(OUTCOME_INK[outcome]);
    pdf.text(OUTCOME_LABELS[outcome], columns.status, y + 14);

    ink(outcome === "success" ? INK : MUTED);
    pdf.text(`${sign}${ngn(t.amount)}`, columns.amount, y + 14, { align: "right" });
    y += rowHeight;
  });

  const pages = pdf.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    pdf.setPage(page);
    pdf.setDrawColor(LINE[0], LINE[1], LINE[2]);
    pdf.line(margin, height - margin - 6, right, height - margin - 6);
    font(8);
    ink(MUTED);
    pdf.text("Gbam account statement. Totals count successful transactions only.", margin, height - margin + 8);
    pdf.text(`Page ${page} of ${pages}`, right, height - margin + 8, { align: "right" });
  }

  return pdf.output("blob");
}

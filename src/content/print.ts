import type { ProtocolId } from "./types";

// Print center (scope 6.10). Four sheets for each procedure. Each sheet is generated from the site's content
// until Dr. Gombera supplies his own edited PDF. To substitute a PDF:
//   1. Put the file in public/print/. His own PDFs keep his file names
//      (11/21/2026), spaces included; links encode them with pdfHref().
//   2. Set `pdf` below: `all` for one file for every procedure, or one entry
//      per procedure (a procedure entry wins over `all`).
// With a PDF set, the print center offers the PDF and the generated page is
// still available as "Print the web version".

export type PrintSheetId = "checklist" | "protocol" | "care" | "red-flags";

export type PrintSheet = {
  id: PrintSheetId;
  title: string;
  summary: string;
  /** Which of Dr. Gombera's documents this sheet corresponds to. */
  matches: string;
  pdf: Partial<Record<ProtocolId | "all", string>>;
};

export const PRINT_SHEETS: PrintSheet[] = [
  {
    id: "checklist",
    title: "Before surgery checklist",
    summary: "PreAdmit, fasting, medications and packing a small bag, with your deadlines if you added a date.",
    matches: "Pre-op letter",
    pdf: {},
  },
  {
    id: "protocol",
    title: "Physical therapy protocol",
    summary: "Your four phases, restrictions, goals and when to move on. Bring it to your therapist.",
    matches: "PT protocol: Open Gluteus Tendon Repair",
    // Open Gluteus Tendon Repair: his protocol with Phase IV. Gluteus Maximus
    // Transfer: its own protocol, with no Phase IV (his decisions, 11/21/2026;
    // a separate protocol rather than an addendum, 11/22/2026).
    pdf: { standard: "/print/Open Glute Repair PT Protocol.pdf", "max-transfer": "/print/Glute Max Transfer PT Protocol.pdf" },
  },
  {
    id: "care",
    title: "Home care sheet",
    summary: "Dressing, showering, ice, brace, activity, driving, work and medications.",
    matches: "Discharge sheet",
    pdf: { all: "/print/OPEN Glute Post Op Instructions.pdf" },
  },
  {
    id: "red-flags",
    title: "When to call card",
    summary: "Warning signs and phone numbers. Keep it on the fridge.",
    matches: "Discharge sheet, warning signs",
    pdf: {},
  },
];

/** Dr. Gombera's letters offered as PDFs only, with no generated version. */
export type PrintLetter = { id: string; title: string; summary: string; matches: string; pdf: string };

export const PRINT_LETTERS: PrintLetter[] = [
  {
    id: "faq",
    title: "What to expect (FAQ)",
    summary: "Dr. Gombera's letter: the surgery, going home, PreAdmit, recovery, risks and pain medication.",
    matches: "Pre-op letter",
    pdf: "/print/OPEN Glute Repair FAQ.pdf",
  },
  {
    // Illustrations drawn from the approved 3D model (scripts/make-poster.mjs); art approved 12/13/2026.
    id: "poster",
    title: "The torn tendon and the repair (poster)",
    summary: "One page with pictures of the torn tendon and the repaired tendon, drawn from the 3D model.",
    matches: "Poster, 12/13/2026",
    pdf: "/print/Gluteus Tendon Tear and Repair Poster.pdf",
  },
];

/** A link to a file in public/print, with spaces and other characters encoded. */
export function pdfHref(path: string): string {
  return encodeURI(path);
}

export function printSheet(id: string): PrintSheet | undefined {
  return PRINT_SHEETS.find((s) => s.id === id);
}

/** Dr. Gombera's PDF for this sheet and procedure, or null to use the generated page. */
export function pdfFor(sheet: PrintSheet, procedure: ProtocolId): string | null {
  return sheet.pdf[procedure] ?? sheet.pdf.all ?? null;
}

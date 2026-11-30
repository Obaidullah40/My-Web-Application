export interface Settings {
  businessName: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  paymentInstructions: string;
  footerText: string;
  logo: string; // small image as a data URL
  brandColor: string; // like #1e40af
  // Invoice defaults
  invoicePrefix: string; // like INV-{YYYY}- ; empty = the default
  defaultCurrency: string; // like BDT ; empty = BDT
  defaultTerms: string;
  defaultNotes: string;
  defaultDueDays: number | null; // due date = issue date + this many days
}

export interface InvoiceNumbering {
  prefix: string; // as saved, may contain {YYYY}
  resolvedPrefix: string; // for today, like INV-2026-
  nextNumber: number;
  preview: string; // like INV-2026-012
}

export interface SettingsResponse {
  success: boolean;
  settings: Settings;
  invoiceNumbering: InvoiceNumbering;
}

// What the settings form sends: nextInvoiceNumber only when it was changed.
export interface SettingsPayload extends Settings {
  nextInvoiceNumber?: number;
}

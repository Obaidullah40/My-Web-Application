import type { INVOICE_STATUSES } from './invoice';

type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export interface ReportTotals {
  invoiced: number; // invoices issued in the period (no drafts or cancelled)
  received: number; // payments dated in the period (reversals subtract)
  outstanding: number; // still unpaid today on the invoices issued in the period
  unpaidNow: number; // all unpaid invoices today, whatever the period
  overdueNow: number;
  unpaidCount: number;
  overdueCount: number;
}

export interface ClientReportRow {
  clientId: string;
  clientName: string;
  invoiceCount: number;
  invoiced: number;
  received: number;
  outstanding: number;
}

export interface ProjectReportRow {
  projectId: string;
  projectName: string;
  clientName: string;
  invoiced: number;
  received: number;
  outstanding: number;
}

export interface UnpaidInvoiceRow {
  _id: string;
  invoiceNumber: string;
  clientId: string;
  clientName: string;
  projectName: string;
  issueDate: string;
  dueDate: string | null;
  currency: string;
  total: number;
  totalPaid: number;
  balanceDue: number;
  status: InvoiceStatus;
  daysOverdue: number;
}

export interface Report {
  currency: string;
  period: { from: string | null; to: string | null };
  totals: ReportTotals;
  byClient: ClientReportRow[];
  byProject: ProjectReportRow[];
  unpaidInvoices: UnpaidInvoiceRow[];
  monthly: { month: string; invoiced: number; received: number }[];
  yearly: { year: number; invoiced: number; received: number }[];
}

export interface ReportResponse {
  success: boolean;
  report: Report;
}

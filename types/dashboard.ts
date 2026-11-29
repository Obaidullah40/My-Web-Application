export interface MonthlyRevenue {
  month: string; // like 2026-07
  amount: number;
}

export interface DashboardStats {
  inquiries: { total: number; new: number; unread: number };
  clients: { total: number; active: number; inactive: number };
  projects: {
    total: number;
    active: number; // planning + in progress
    planning: number;
    inProgress: number;
    completed: number;
    onHold: number;
    cancelled: number;
  };
  invoices: {
    total: number;
    draft: number;
    unpaid: number;
    partiallyPaid: number;
    paid: number;
    overdue: number;
    cancelled: number;
  };
  financial: {
    currency: string;
    totalInvoiced: number;
    totalPaid: number;
    totalOutstanding: number;
    thisMonthRevenue: number;
    lastMonthRevenue: number;
    monthlyRevenue: MonthlyRevenue[];
  };
  recent: {
    clients: { _id: string; name: string; company: string; status: string; createdAt: string }[];
    projects: { _id: string; name: string; clientName: string; status: string; createdAt: string }[];
    invoices: {
      _id: string;
      invoiceNumber: string;
      clientName: string;
      projectName: string;
      currency: string;
      total: number;
      balanceDue: number;
      status: string;
      issueDate: string;
    }[];
    inquiries: {
      _id: string;
      name: string;
      service: string;
      message: string;
      status: string;
      isRead: boolean;
      isImportant: boolean;
      createdAt: string;
    }[];
    payments: {
      _id: string;
      invoiceId: string;
      invoiceNumber: string;
      clientName: string;
      amount: number;
      paymentDate: string;
      method: string;
      type: 'payment' | 'reversed' | 'reversal';
    }[];
  };
}

export interface DashboardResponse {
  success: boolean;
  stats: DashboardStats;
}

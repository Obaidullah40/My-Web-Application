import type { Pagination } from '@/types/client';

export const INQUIRY_STATUSES = ['new', 'contacted', 'in_discussion', 'converted', 'closed'] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export interface Inquiry {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  subject?: string;
  service?: string;
  budget?: string;
  timeline?: string;
  message: string;
  status: InquiryStatus;
  isRead: boolean;
  isImportant: boolean;
  isSpam?: boolean;
  source: string;
  createdAt: string;
  updatedAt: string;
}

export interface InquiryListResponse {
  success: boolean;
  data: Inquiry[];
  pagination: Pagination;
  summary: { total: number; new: number; unread: number; spam: number };
}

export interface InquiryResponse {
  success: boolean;
  inquiry: Inquiry;
}

export type UserDesignation = "student" | "teacher";
export type NoteStatus = "published" | "private";
export type TransactionStatus = "PENDING" | "SUCCESS" | "FAILED" | "CANCELLED";

export interface User {
  _id: string;
  name: string;
  email?: string;
  designation: UserDesignation;
  college: string;
  department: string;
  course: string;
  year: string;
  bio: string;
  chocolateBalance: number;
  totalEarnings: number;
  createdAt: string;
  updatedAt?: string;
}

export interface NoteAuthor {
  _id: string;
  name: string;
  designation: UserDesignation;
  college?: string;
  department?: string;
}

export interface NoteFile {
  originalName: string;
  fileName: string;
  filePath: string;
  mimeType: string;
  size: number;
}

export interface Note {
  _id: string;
  title: string;
  description: string;
  subject: string;
  department: string;
  course: string;
  year: string;
  semester: string;
  file: NoteFile;
  uploadedBy: NoteAuthor;
  downloadCount: number;
  chocolateCount: number;
  ratingAverage: number;
  ratingCount: number;
  status: NoteStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  _id: string;
  note: string;
  user: NoteAuthor;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  _id: string;
  supporter: NoteAuthor;
  creator: NoteAuthor;
  note: {
    _id: string;
    title: string;
    subject: string;
  } | null;
  quantity: number;
  amount: number;
  message: string;
  status: TransactionStatus;
  reference: string;
  createdAt: string;
  updatedAt: string;
}

export interface MonthlyEarning {
  month: string;
  label: string;
  earnings: number;
  chocolates: number;
}

export interface DashboardActivityItem {
  id: string;
  type: "chocolate_received" | "chocolate_sent" | "review_received";
  status?: TransactionStatus;
  quantity?: number;
  amount?: number;
  message?: string;
  reference?: string;
  rating?: number;
  comment?: string;
  note: { _id: string; title: string; subject?: string } | null;
  actor: NoteAuthor | null;
  createdAt: string;
}

export interface DashboardData {
  totals: {
    totalNotes: number;
    publishedNotes: number;
    privateNotes: number;
    totalDownloads: number;
    totalChocolatesOnNotes: number;
    chocolateBalance: number;
    totalEarnings: number;
    totalChocolatesSent: number;
    totalSpent: number;
    totalReviewsReceived: number;
    averageRating: number;
  };
  monthlyEarnings: MonthlyEarning[];
  recentActivity: DashboardActivityItem[];
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

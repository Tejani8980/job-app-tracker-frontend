// Types based on the backend models

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  created_at: string;
}

export interface Application {
  id: string | number; // Support both UUID strings and numeric IDs
  jobTitle: string;
  companyName: string;
  status: ApplicationStatus;
  fileName?: string;
  filePath?: string;
  appliedDate?: string; // When user actually applied to the job
  created_at: string;
  updated_at: string;
}

export type ApplicationStatus = 'Applied' | 'Interview Scheduled' | 'Interviewing' | 'Offer' | 'Rejected';

export interface ApplicationFormData {
  jobTitle: string;
  companyName: string;
  status: ApplicationStatus;
  fileName?: string;
  file?: File;
  appliedDate?: string;
  description?: string;
  location?: string;
  salary?: number;
  jobUrl?: string;
}

export interface FileInfo {
  id: number;
  fileName: string;
  filePath: string;
  upload_date: string;
}

export interface AuthResponse {
  message: string;
  token?: string;
  user?: User;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
}

export interface ApiError {
  message: string;
  error?: string;
}

export interface Document {
  id: string;
  applicationId?: string;
  fileName: string;
  filePath?: string;
  s3Key?: string;
  url?: string;
  fileSize?: number;
  uploadDate?: string;  // Keep for backward compatibility
  uploadedAt: string;   // New field from backend (required)
}

export interface Note {
  id: string;
  applicationId: string;
  title: string;
  description: string;
  type: 'personal' | 'work' | 'interview' | 'follow-up';
  createdAt: string;
  updatedAt: string;
}

export interface CreateNoteData {
  title: string;
  description: string;
  type: 'personal' | 'work' | 'interview' | 'follow-up';
}

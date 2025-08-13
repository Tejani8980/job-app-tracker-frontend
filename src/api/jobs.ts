import api from './config';
import type { Application, ApplicationFormData, FileInfo, ApplicationStatus, Document, Note, CreateNoteData } from '../types';

// Backend response type based on what we're actually receiving
interface BackendApplication {
  id?: number;
  entityType?: string;
  userEmail?: string;
  resumeS3Key?: string;
  companyName?: string;
  status?: string;
  jobTitle?: string;
  position?: string;
  fileName?: string;
  filePath?: string;
  appliedDate?: string;
  created_at?: string;
  updated_at?: string;
  createdAt?: string;
  updatedAt?: string;
  applicationId?: string; // The UUID from backend
}

export const applicationsAPI = {
  getAll: async (): Promise<Application[]> => {
    // Use /applications since it was working in your logs
    const response = await api.get('/applications');
    
    // Handle different response structures
    const data = response.data.applications || response.data;
    
    if (!Array.isArray(data)) {
      console.error('Expected array but got:', data);
      return [];
    }
    
    // Map backend structure to frontend Application type
    return data.map((item: BackendApplication, index: number) => {
      // Use the proper applicationId from backend
      const uniqueId = item.applicationId || item.id || (index + 1000);
        
      return {
        id: uniqueId, // Use the UUID from backend
        jobTitle: item.jobTitle || item.position || 'Not specified',
        companyName: item.companyName || 'Unknown Company',
        status: (item.status as ApplicationStatus) || 'Applied',
        fileName: item.fileName || item.resumeS3Key || 'resume.txt',
        filePath: item.filePath || item.resumeS3Key,
        appliedDate: item.appliedDate,
        created_at: item.created_at || item.createdAt || new Date().toISOString(),
        updated_at: item.updated_at || item.updatedAt || new Date().toISOString(),
      } as Application;
    });
  },

  getById: async (id: string | number): Promise<Application> => {
    const response = await api.get(`/applications/${id}`);
    
    // Map backend response to frontend Application type
    const item = response.data.application || response.data;
    return {
      id: item.applicationId || item.id || id,
      jobTitle: item.jobTitle || 'Not specified',
      companyName: item.companyName || 'Unknown Company',
      status: (item.status as ApplicationStatus) || 'Applied',
      fileName: item.fileName || item.resumeS3Key || 'resume.txt',
      filePath: item.filePath || item.resumeS3Key,
      created_at: item.created_at || item.createdAt || new Date().toISOString(),
      updated_at: item.updated_at || item.updatedAt || new Date().toISOString(),
    } as Application;
  },

  getStatusCounts: async (): Promise<Record<string, number>> => {
    // Use /applications since it was working in your logs  
    const response = await api.get('/applications/status-counts');
    
    // Handle different response structures
    return response.data.counts || response.data || {};
  },

  create: async (data: ApplicationFormData): Promise<Application> => {
    const formData = new FormData();
    formData.append('jobTitle', data.jobTitle);
    formData.append('companyName', data.companyName);
    formData.append('status', data.status);
    
    // Backend requires a file, so provide empty file if none selected
    if (data.file) {
      formData.append('file', data.file);
    } else {
      // Create a proper empty file with a generic name
      const emptyFile = new File([''], 'resume.txt', { type: 'text/plain' });
      formData.append('file', emptyFile);
    }

    const response = await api.post('/applications', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    // Map backend response to frontend Application type
    const item = response.data.application || response.data;
    return {
      id: item.applicationId || item.id || Date.now(), // Use UUID if available
      jobTitle: item.jobTitle || data.jobTitle,
      companyName: item.companyName || data.companyName,
      status: (item.status as ApplicationStatus) || data.status,
      fileName: item.fileName || item.resumeS3Key || data.fileName || 'resume.txt',
      filePath: item.filePath || item.resumeS3Key,
      created_at: item.created_at || item.createdAt || new Date().toISOString(),
      updated_at: item.updated_at || item.updatedAt || new Date().toISOString(),
    } as Application;
  },

  update: async (id: string | number, data: Partial<ApplicationFormData>): Promise<Application> => {
    try {
      // Based on Postman collection, update uses JSON (not FormData)
      const updateData = {
        jobTitle: data.jobTitle,
        companyName: data.companyName,
        status: data.status,
        appliedDate: data.appliedDate || new Date().toISOString(),
      };

      const response = await api.put(`/applications/${id}`, updateData, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      // Map backend response to frontend Application type
      const item = response.data.application || response.data;
      return {
        id: item.applicationId || item.id || id,
        jobTitle: item.jobTitle || data.jobTitle || '',
        companyName: item.companyName || data.companyName || '',
        status: (item.status as ApplicationStatus) || data.status || 'Applied',
        fileName: item.fileName || item.resumeS3Key || 'resume.txt',
        filePath: item.filePath || item.resumeS3Key,
        created_at: item.created_at || item.createdAt || new Date().toISOString(),
        updated_at: item.updated_at || item.updatedAt || new Date().toISOString(),
      } as Application;
    } catch (error: unknown) {
      const apiError = error as { response?: { status?: number } };
      // If it's a 404, it means the update endpoint doesn't exist
      if (apiError.response?.status === 404) {
        console.warn('Update endpoint not found. This operation may not be supported by the backend.');
        throw new Error('Update operation not supported by backend (404)');
      }
      // Re-throw other errors
      throw error;
    }
  },

  delete: async (id: string | number): Promise<void> => {
    try {
      await api.delete(`/applications/${id}`);
    } catch (error: unknown) {
      const apiError = error as { response?: { status?: number } };
      // If it's a 404, it means the delete endpoint doesn't exist
      if (apiError.response?.status === 404) {
        console.warn('Delete endpoint not found. This operation may not be supported by the backend.');
        throw new Error('Delete operation not supported by backend (404)');
      }
      // Re-throw other errors
      throw error;
    }
  },

  // File operations
  uploadFile: async (data: { jobTitle: string; companyName: string; status: string; file: File }): Promise<FileInfo> => {
    const formData = new FormData();
    formData.append('file', data.file);
    formData.append('jobTitle', data.jobTitle);
    formData.append('companyName', data.companyName);
    formData.append('status', data.status);
    
    const response = await api.post('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  downloadFile: async (fileName: string): Promise<Blob> => {
    const response = await api.get(`/files/download/${fileName}`, {
      responseType: 'blob',
    });
    return response.data;
  },

  // Download resume using fileKey (from Postman collection)
  downloadResume: async (fileKey: string): Promise<Blob> => {
    const response = await api.get(`/applications/download?fileKey=${fileKey}`, {
      responseType: 'blob',
    });
    return response.data;
  },
};

// Supporting Documents API (based on Postman collection)
export const documentsAPI = {
  // Add supporting documents
  addDocuments: async (applicationId: string, files: File[]): Promise<Document[]> => {
    const formData = new FormData();
    
    files.forEach(file => {
      formData.append('files', file);
    });

    const response = await api.post(`/applications/${applicationId}/documents`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  },

  // Get supporting documents
  getDocuments: async (applicationId: string): Promise<Document[]> => {
    const response = await api.get(`/applications/${applicationId}/documents`);
    // Handle both direct array and wrapped object responses
    const data = response.data.supportingDocuments || response.data;
    return Array.isArray(data) ? data : [];
  },

  // Delete supporting document
  deleteDocument: async (applicationId: string, docId: string): Promise<void> => {
    await api.delete(`/applications/${applicationId}/documents/${docId}`);
  },

  // Download supporting document
  downloadDocument: async (applicationId: string, docId: string): Promise<Blob> => {
    const response = await api.get(`/applications/${applicationId}/documents/${docId}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },
};

// Notes API (based on Postman collection)
export const notesAPI = {
  // Add note
  addNote: async (applicationId: string, noteData: CreateNoteData): Promise<Note> => {
    const response = await api.post(`/applications/${applicationId}/notes`, noteData, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  },

  // Get notes
  getNotes: async (applicationId: string): Promise<Note[]> => {
    const response = await api.get(`/applications/${applicationId}/notes`);
    // Handle both direct array and wrapped object responses
    const data = response.data.notes || response.data;
    return Array.isArray(data) ? data : [];
  },

  // Update note
  updateNote: async (applicationId: string, noteId: string, noteData: CreateNoteData): Promise<Note> => {
    const response = await api.put(`/applications/${applicationId}/notes/${noteId}`, noteData, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  },

  // Delete note
  deleteNote: async (applicationId: string, noteId: string): Promise<void> => {
    await api.delete(`/applications/${applicationId}/notes/${noteId}`);
  },
};

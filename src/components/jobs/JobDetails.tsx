import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { FiTrash2, FiEdit, FiPlus, FiX, FiEye, FiDownload } from 'react-icons/fi';
import { applicationsAPI, documentsAPI, notesAPI } from '../../api/jobs';
import type { Application, Document, Note, CreateNoteData } from '../../types';
import './JobDetails.css';

const JobDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Try to get application from navigation state first
  const passedApplication = location.state?.application as Application | undefined;
  
  const [application, setApplication] = useState<Application | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Note form state
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [noteFormData, setNoteFormData] = useState<CreateNoteData>({
    title: '',
    description: '',
    type: 'personal',
  });
  const [noteLoading, setNoteLoading] = useState(false);
  
  // Document upload state
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadLoading, setUploadLoading] = useState(false);

  const loadDocuments = useCallback(async () => {
    if (!id) return;
    
    try {
      console.log('Loading documents for application ID:', id);
      const docs = await documentsAPI.getDocuments(id);
      console.log('Received documents data:', docs);
      setDocuments(docs);
    } catch (err) {
      console.warn('Documents endpoint not available or failed:', err);
      // Set empty array instead of throwing error
      setDocuments([]);
    }
  }, [id]);

  const loadNotes = useCallback(async () => {
    if (!id) return;
    
    try {
      console.log('Loading notes for application ID:', id);
      const notesData = await notesAPI.getNotes(id);
      console.log('Received notes data:', notesData);
      setNotes(notesData);
    } catch (err) {
      console.warn('Notes endpoint not available or failed:', err);
      // Set empty array instead of throwing error
      setNotes([]);
    }
  }, [id]);

  const loadApplicationDetails = useCallback(async () => {
    if (!id) return;
    
    setLoading(true);
    setError('');
    
    try {
      let app: Application | null = null;
      
      console.log('Loading application details for ID:', id);
      
      // Use passed application data if available
      if (passedApplication) {
        app = passedApplication;
        console.log('Using passed application data:', app);
      } else {
        // Fallback: try to get the specific application by ID
        try {
          console.log('Fetching application by ID:', id);
          app = await applicationsAPI.getById(id);
          console.log('Successfully fetched application:', app);
        } catch (getByIdError) {
          console.warn('Failed to get application by ID, trying to get from all applications:', getByIdError);
          
          // Fallback: Get all applications and find the one with matching ID
          const allApplications = await applicationsAPI.getAll();
          console.log('All applications:', allApplications);
          app = allApplications.find(a => a.id.toString() === id) || null;
          
          if (!app) {
            throw new Error('Application not found');
          }
          console.log('Found application in list:', app);
        }
      }
      
      setApplication(app);
      
      // Load documents and notes (these might also fail if not implemented)
      try {
        await Promise.all([
          loadDocuments(),
          loadNotes(),
        ]);
      } catch (docNotesError) {
        console.warn('Failed to load documents/notes (might not be implemented yet):', docNotesError);
        // Don't throw error here, just log warning
      }
    } catch (err) {
      console.error('Error loading application details:', err);
      setError('Failed to load application details. The application might not exist or the backend endpoint is not available.');
    } finally {
      setLoading(false);
    }
  }, [id, passedApplication, loadDocuments, loadNotes]);

  useEffect(() => {
    if (id) {
      loadApplicationDetails();
    }
  }, [id, loadApplicationDetails]);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    
    setNoteLoading(true);
    
    try {
      await notesAPI.addNote(id, noteFormData);
      setNoteFormData({ title: '', description: '', type: 'personal' });
      setShowNoteForm(false);
      await loadNotes();
    } catch (err) {
      console.error('Error adding note:', err);
      setError('Failed to add note');
    } finally {
      setNoteLoading(false);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!id || !confirm('Are you sure you want to delete this note?')) return;
    
    try {
      await notesAPI.deleteNote(id, noteId);
      await loadNotes();
    } catch (err) {
      console.error('Error deleting note:', err);
      setError('Failed to delete note');
    }
  };

  const handleFileUpload = async () => {
    if (!id || selectedFiles.length === 0) return;
    
    setUploadLoading(true);
    
    try {
      await documentsAPI.addDocuments(id, selectedFiles);
      setSelectedFiles([]);
      await loadDocuments();
    } catch (err) {
      console.error('Error uploading files:', err);
      setError('Failed to upload files');
    } finally {
      setUploadLoading(false);
    }
  };

  const handleDeleteDocument = async (docId: string) => {
    if (!id || !confirm('Are you sure you want to delete this document?')) return;
    
    try {
      await documentsAPI.deleteDocument(id, docId);
      await loadDocuments();
    } catch (err) {
      console.error('Error deleting document:', err);
      setError('Failed to delete document');
    }
  };

  const handleViewDocument = async (doc: Document) => {
    if (!id) return;
    
    try {
      // Try using the direct S3 URL if available
      if (doc.url) {
        window.open(doc.url, '_blank');
        return;
      }
      
      // Fallback to API download
      const blob = await documentsAPI.downloadDocument(id, doc.id);
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
      // Clean up the blob URL after a delay to allow the browser to open it
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error('Error viewing document:', err);
      setError('Failed to view document');
    }
  };

  const handleDownloadResume = async () => {
    if (!application?.filePath) {
      setError('No resume file available for download');
      return;
    }
    
    try {
      const blob = await applicationsAPI.downloadResume(application.filePath);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = application.fileName || 'resume.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error downloading resume:', err);
      setError('Failed to download resume');
    }
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      console.warn('Error formatting date:', dateString, error);
      return 'Invalid date';
    }
  };

  const getStatusClass = (status: string) => {
    return `status-${status.toLowerCase().replace(' ', '-')}`;
  };

  if (loading) {
    return (
      <div className="job-details">
        <div className="loading">Loading application details...</div>
      </div>
    );
  }

  if (error && !application) {
    return (
      <div className="job-details">
        <div className="error-message">{error}</div>
        <button onClick={() => navigate('/dashboard')} className="btn-secondary">
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="job-details">
        <div className="error-message">Application not found</div>
        <button onClick={() => navigate('/dashboard')} className="btn-secondary">
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="job-details">
      <div className="job-details-header">
        <div className="details-header-left">
          <button onClick={() => navigate('/dashboard')} className="back-button">
            ← Back to Dashboard
          </button>
        </div>
        <h1>Application Details</h1>
        <div className="details-actions">
          <button 
            onClick={() => navigate(`/application/${application.id}/edit`, { 
              state: { application } 
            })} 
            className="btn-primary"
          >
            <FiEdit /> Edit Application
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Application Info */}
      <div className="details-section">
        <h2>Application Information</h2>
        <div className="application-info">
          <div className="info-grid">
            <div className="info-item">
              <label>Position:</label>
              <span>{application.jobTitle}</span>
            </div>
            <div className="info-item">
              <label>Company:</label>
              <span>{application.companyName}</span>
            </div>
            <div className="info-item">
              <label>Status:</label>
              <span className={`status-badge ${getStatusClass(application.status)}`}>
                {application.status}
              </span>
            </div>
            <div className="info-item">
              <label>Applied Date:</label>
              <span>{formatDate(application.created_at)}</span>
            </div>
            <div className="info-item">
              <label>Last Updated:</label>
              <span>{formatDate(application.updated_at)}</span>
            </div>
            {application.fileName && (
              <div className="info-item">
                <label>Resume:</label>
                <div className="resume-info">
                  <span>{application.fileName}</span>
                  <button
                    onClick={handleDownloadResume}
                    className="btn-secondary-small"
                  >
                    <FiDownload /> Download
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Documents Section */}
      <div className="details-section">
        <h2>Supporting Documents</h2>
        
        {/* File Upload */}
        <div className="file-upload-section">
          <input
            type="file"
            multiple
            onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))}
            className="file-input"
          />
          {selectedFiles.length > 0 && (
            <div>
              <p>Selected files: {selectedFiles.map(f => f.name).join(', ')}</p>
              <button
                onClick={handleFileUpload}
                disabled={uploadLoading}
                className="btn-primary"
              >
                {uploadLoading ? 'Uploading...' : 'Upload Files'}
              </button>
            </div>
          )}
        </div>

        {/* Documents List */}
        <div className="documents-list">
          {documents.length === 0 ? (
            <p>No supporting documents uploaded yet.</p>
          ) : (
            documents.map((doc) => (
              <div key={doc.id} className="document-item">
                <div className="document-info">
                  <span className="document-name">{doc.fileName}</span>
                  <span className="document-date">
                    {formatDate(doc.uploadedAt || doc.uploadDate)}
                  </span>
                </div>
                <div className="document-actions">
                  <button
                    onClick={() => handleViewDocument(doc)}
                    className="btn-secondary"
                  >
                    <FiEye /> View
                  </button>
                  <button
                    onClick={() => handleDeleteDocument(doc.id)}
                    className="btn-danger"
                  >
                    <FiTrash2 /> Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Notes Section */}
      <div className="details-section">
        <div className="section-header">
          <h2>Notes</h2>
          <button
            onClick={() => setShowNoteForm(!showNoteForm)}
            className="btn-primary"
          >
            {showNoteForm ? <><FiX /> Cancel</> : <><FiPlus /> Add Note</>}
          </button>
        </div>

        {/* Add Note Form */}
        {showNoteForm && (
          <form onSubmit={handleAddNote} className="note-form">
            <div className="form-group">
              <label htmlFor="noteTitle">Title:</label>
              <input
                type="text"
                id="noteTitle"
                value={noteFormData.title}
                onChange={(e) => setNoteFormData({ ...noteFormData, title: e.target.value })}
                required
                disabled={noteLoading}
              />
            </div>
            <div className="form-group">
              <label htmlFor="noteType">Type:</label>
              <select
                id="noteType"
                value={noteFormData.type}
                onChange={(e) => setNoteFormData({ ...noteFormData, type: e.target.value as CreateNoteData['type'] })}
                disabled={noteLoading}
              >
                <option value="personal">Personal</option>
                <option value="work">Work</option>
                <option value="interview">Interview</option>
                <option value="follow-up">Follow-up</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="noteDescription">Description:</label>
              <textarea
                id="noteDescription"
                value={noteFormData.description}
                onChange={(e) => setNoteFormData({ ...noteFormData, description: e.target.value })}
                rows={4}
                required
                disabled={noteLoading}
              />
            </div>
            <button type="submit" disabled={noteLoading} className="btn-primary">
              {noteLoading ? 'Adding...' : 'Add Note'}
            </button>
          </form>
        )}

        {/* Notes List */}
        <div className="notes-list">
          {notes.length === 0 ? (
            <p>No notes added yet.</p>
          ) : (
            notes.map((note) => (
              <div key={note.id} className="note-item">
                <div className="note-header">
                  <h4>{note.title}</h4>
                  <div className="note-meta">
                    <span className={`note-type ${note.type}`}>{note.type}</span>
                    <span className="note-date">{formatDate(note.createdAt)}</span>
                    <button
                      onClick={() => handleDeleteNote(note.id)}
                      className="btn-danger-small"
                    >
                      <FiTrash2 /> Delete
                    </button>
                  </div>
                </div>
                <p className="note-description">{note.description}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default JobDetails;

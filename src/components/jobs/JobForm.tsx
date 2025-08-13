import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { applicationsAPI } from '../../api/jobs';
import type { Application, ApplicationFormData, ApplicationStatus } from '../../types';
import './JobForm.css';

interface JobFormProps {
  application?: Application;
  onApplicationCreated?: (application: Application) => void;
  onApplicationUpdated?: (application: Application) => void;
  onCancel: () => void;
}

const JobForm: React.FC<JobFormProps> = ({ 
  application, 
  onApplicationCreated, 
  onApplicationUpdated,
  onCancel 
}) => {
  const [formData, setFormData] = useState<ApplicationFormData>({
    jobTitle: application?.jobTitle || '',
    companyName: application?.companyName || '',
    status: application?.status || 'Applied',
    fileName: application?.fileName || '',
    appliedDate: application?.created_at ? new Date(application.created_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editFailed, setEditFailed] = useState(false);

  // Debug: Log the application data being passed
  console.log('JobForm received application data:', application);
  console.log('JobForm initialized formData:', {
    jobTitle: application?.jobTitle || '',
    companyName: application?.companyName || '',
    status: application?.status || 'Applied',
    fileName: application?.fileName || '',
  });

  // Update form data when application prop changes (important for inline editing)
  useEffect(() => {
    if (application) {
      console.log('Updating form data with application:', application);
      setFormData({
        jobTitle: application.jobTitle || '',
        companyName: application.companyName || '',
        status: application.status || 'Applied',
        fileName: application.fileName || '',
        appliedDate: application.created_at ? new Date(application.created_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      });
    }
  }, [application]);

  const statusOptions: ApplicationStatus[] = ['Applied', 'Interview Scheduled', 'Interviewing', 'Offer', 'Rejected'];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev: ApplicationFormData) => ({
      ...prev,
      [name]: value,
    }));
    // Clear edit failed state when user makes changes
    if (editFailed) {
      setEditFailed(false);
      setError('');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleCreateAsNew = async () => {
    setLoading(true);
    setError('');
    setEditFailed(false);

    try {
      const submissionData = {
        ...formData,
        file: selectedFile || undefined,
      };

      // Force create as new application (ignore the existing application)
      const newApplication = await applicationsAPI.create(submissionData);
      onApplicationCreated?.(newApplication);
    } catch (err) {
      const error = err as { 
        response?: { 
          data?: { message?: string; error?: string };
        };
        message?: string;
      };
      console.error('Create as new error:', error);
      setError(
        error.response?.data?.message || 
        error.response?.data?.error || 
        error.message ||
        'Failed to create new application'
      );
    } finally {
      setLoading(false);
    }
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const submissionData = {
        ...formData,
        file: selectedFile || undefined,
      };

      if (application) {
        // Update existing application
        console.log('Attempting to update application with ID:', application.id);
        const updatedApplication = await applicationsAPI.update(application.id, submissionData);
        onApplicationUpdated?.(updatedApplication);
        toast.success('Job application updated successfully!');
      } else {
        // Create new application
        const newApplication = await applicationsAPI.create(submissionData);
        onApplicationCreated?.(newApplication);
        toast.success('Job application created successfully!');
      }
    } catch (err) {
      const error = err as { 
        response?: { 
          data?: { message?: string; error?: string };
          status?: number;
        };
        message?: string;
      };
      console.error('Form submission error:', error);
      
      // Handle different error scenarios
      if (error.response?.status === 404 && application) {
        setError('Edit operation is not supported by the backend. The update endpoint is not available. You can create a new application with these details instead by clicking "Create as New" below.');
        setEditFailed(true);
        toast.error('Update operation not supported by backend');
      } else if (error.message?.includes('Update operation not supported')) {
        setError('Update functionality is not yet implemented on the backend. You can create a new application with these details instead.');
        setEditFailed(true);
        toast.error('Update functionality not implemented');
      } else {
        const errorMessage = error.response?.data?.message || 
          error.response?.data?.error || 
          error.message ||
          'Failed to save job application';
        setError(errorMessage);
        setEditFailed(false);
        toast.error(application ? 'Failed to update job application' : 'Failed to create job application');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="job-form">
      <h2>{application ? 'Edit Job Application' : 'Add New Job Application'}</h2>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="companyName">Company *</label>
            <input
              type="text"
              id="companyName"
              name="companyName"
              value={formData.companyName}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="jobTitle">Position *</label>
            <input
              type="text"
              id="jobTitle"
              name="jobTitle"
              value={formData.jobTitle}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="status">Status *</label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              required
              disabled={loading}
            >
              {statusOptions.map(status => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="appliedDate">Applied Date *</label>
            <input
              type="date"
              id="appliedDate"
              name="appliedDate"
              value={formData.appliedDate}
              onChange={handleChange}
              max={new Date().toISOString().split('T')[0]}
              required
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="fileName">Resume/Document</label>
            <input
              type="file"
              id="fileName"
              onChange={handleFileChange}
              accept=".pdf,.doc,.docx"
              disabled={loading}
            />
            {formData.fileName && (
              <div className="current-file">
                Current file: {formData.fileName}
              </div>
            )}
          </div>
        </div>

        <div className="form-actions">
          <button type="button" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          {editFailed && application && (
            <button 
              type="button" 
              onClick={handleCreateAsNew} 
              disabled={loading}
              className="secondary"
            >
              {loading ? 'Creating...' : 'Create as New'}
            </button>
          )}
          <button type="submit" disabled={loading} className="primary">
            {loading ? 'Saving...' : (application ? 'Update' : 'Create')} Application
          </button>
        </div>
      </form>
    </div>
  );
};

export default JobForm;

import React, { useState } from 'react';
import toast from 'react-hot-toast';
import type { Application } from '../../types';
import JobCard from './JobCard';
import JobForm from './JobForm';
import { applicationsAPI } from '../../api/jobs';
import './JobList.css';

interface JobListProps {
  applications: Application[];
  onApplicationsUpdated: () => void;
}

const JobList: React.FC<JobListProps> = ({ applications, onApplicationsUpdated }) => {
  const [editingApplication, setEditingApplication] = useState<Application | undefined>(undefined);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleEdit = (application: Application) => {
    setEditingApplication(application);
    setShowForm(true);
  };

  const handleDelete = async (applicationId: string | number) => {
    if (!window.confirm('Are you sure you want to delete this application?')) {
      return;
    }

    console.log('Attempting to delete application with ID:', applicationId);

    try {
      setLoading(true);
      
      // Try to delete using the API
      await applicationsAPI.delete(applicationId);
      console.log('Delete successful, refreshing list');
      onApplicationsUpdated();
      toast.success('Job application deleted successfully!');
    } catch (err) {
      console.error('Delete failed:', err);
      const error = err as { response?: { data?: { message?: string }; status?: number }; message?: string };
      
      // Handle different error scenarios
      if (error.response?.status === 404) {
        // If 404, the delete endpoint doesn't exist
        setError('Delete functionality is not yet implemented on the backend. The application may have already been removed or the delete endpoint is not available.');
        toast.error('Delete functionality not available on backend');
        
        // Refresh the list to show current state
        console.log('Refreshing list due to 404 delete error');
        onApplicationsUpdated();
      } else if (error.message?.includes('not supported')) {
        setError('Delete operation is currently not supported by the backend. Please refresh the page to see current applications.');
        toast.error('Delete operation not supported');
      } else {
        const errorMessage = error.response?.data?.message || error.message || 'Failed to delete application. Please try refreshing the page.';
        setError(errorMessage);
        toast.error('Failed to delete job application');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleApplicationUpdated = () => {
    setShowForm(false);
    setEditingApplication(undefined);
    onApplicationsUpdated();
  };

  const handleApplicationCreated = () => {
    setShowForm(false);
    onApplicationsUpdated();
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingApplication(undefined);
  };

  if (showForm) {
    return (
      <JobForm
        application={editingApplication}
        onApplicationUpdated={handleApplicationUpdated}
        onApplicationCreated={handleApplicationCreated}
        onCancel={handleCancel}
      />
    );
  }

  return (
    <div className="job-list">
      {error && (
        <div className="error-message">
          {error}
          <button onClick={() => setError('')} className="close-error">×</button>
        </div>
      )}

      {!Array.isArray(applications) || applications.length === 0 ? (
        <div className="empty-state">
          <h3>No applications yet</h3>
          <p>Start by adding your first job application!</p>
        </div>
      ) : (
        <div className="applications-grid">
          {applications.map((application) => (
            <JobCard
              key={application.id}
              application={application}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {loading && <div className="loading">Processing...</div>}
    </div>
  );
};

export default JobList;

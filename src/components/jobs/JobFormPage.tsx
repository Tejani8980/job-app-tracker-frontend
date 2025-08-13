import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { applicationsAPI } from '../../api/jobs';
import JobForm from './JobForm';
import type { Application } from '../../types';
import './JobFormPage.css';

const JobFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Check if application data was passed via navigation state
  const passedApplication = location.state?.application as Application | undefined;
  
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEditMode = Boolean(id);

  const loadApplication = useCallback(async () => {
    if (!id) return;
    
    setLoading(true);
    setError('');
    
    try {
      // Try to get the specific application by ID
      const app = await applicationsAPI.getById(id);
      setApplication(app);
    } catch (err) {
      console.warn('Failed to get application by ID, trying to get from all applications:', err);
      
      try {
        // Fallback: Get all applications and find the one with matching ID
        const allApplications = await applicationsAPI.getAll();
        const foundApp = allApplications.find(a => a.id.toString() === id);
        
        if (foundApp) {
          setApplication(foundApp);
        } else {
          setError('Application not found');
        }
      } catch (fallbackErr) {
        console.error('Failed to load application:', fallbackErr);
        setError('Failed to load application details');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (isEditMode && !passedApplication) {
      // If editing but no application data passed, try to fetch it
      loadApplication();
    } else if (passedApplication) {
      // Use the passed application data
      setApplication(passedApplication);
    }
  }, [id, passedApplication, isEditMode, loadApplication]);

  const handleApplicationCreated = (newApplication: Application) => {
    console.log('Application created:', newApplication);
    // Navigate to the details page of the newly created application
    navigate(`/application/${newApplication.id}`, { 
      state: { application: newApplication } 
    });
  };

  const handleApplicationUpdated = (updatedApplication: Application) => {
    console.log('Application updated:', updatedApplication);
    // Navigate back to the details page with updated data
    navigate(`/application/${updatedApplication.id}`, { 
      state: { application: updatedApplication } 
    });
  };

  const handleCancel = () => {
    if (isEditMode && id) {
      // Go back to details page
      navigate(`/application/${id}`, { 
        state: { application } 
      });
    } else {
      // Go back to dashboard
      navigate('/dashboard');
    }
  };

  if (loading) {
    return (
      <div className="job-form-page">
        <div className="loading">Loading application details...</div>
      </div>
    );
  }

  if (isEditMode && error) {
    return (
      <div className="job-form-page">
        <div className="error-message">{error}</div>
        <button onClick={() => navigate('/dashboard')} className="btn-secondary">
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="job-form-page">
      <div className="job-form-header">
        <h1>{isEditMode ? 'Edit Application' : 'Create New Application'}</h1>
      </div>
      
      <JobForm
        application={isEditMode ? application || undefined : undefined}
        onApplicationCreated={handleApplicationCreated}
        onApplicationUpdated={handleApplicationUpdated}
        onCancel={handleCancel}
      />
    </div>
  );
};

export default JobFormPage;

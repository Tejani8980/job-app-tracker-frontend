import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiInfo, FiEdit, FiTrash2 } from 'react-icons/fi';
import type { Application } from '../../types';
import './JobCard.css';

interface JobCardProps {
  application: Application;
  onEdit: (application: Application) => void;
  onDelete: (applicationId: string | number) => void;
}
const JobCard: React.FC<JobCardProps> = ({ application, onEdit, onDelete }) => {
  const navigate = useNavigate();
  
  const getStatusClass = (status: string) => {
    return `status-${status.toLowerCase()}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const handleViewDetails = () => {
    // Pass application data through navigation state to avoid API dependency
    navigate(`/application/${application.id}`, { 
      state: { application } 
    });
  };

  return (
    <div className="job-card">
      <div className="job-card-header">
        <h3 className="job-title">{application.jobTitle}</h3>
        <span className={`job-status ${getStatusClass(application.status)}`}>
          {application.status}
        </span>
      </div>
      
      <div className="job-card-content">
        <div className="job-company">{application.companyName}</div>
        
        <div className="job-date">
          Applied: {formatDate(application.appliedDate || application.created_at)}
        </div>
        
        {application.fileName && (
          <div className="job-file">
            <strong>Resume:</strong> {application.fileName}
          </div>
        )}
      </div>
      
      <div className="job-card-actions">
        <button 
          onClick={handleViewDetails}
          className="action-button view"
        >
          <FiInfo /> Details
        </button>
        <button 
          onClick={() => onEdit(application)}
          className="action-button edit"
        >
          <FiEdit /> Edit
        </button>
        <button 
          onClick={() => onDelete(application.id)}
          className="action-button delete"
        >
          <FiTrash2 /> Delete
        </button>
      </div>
    </div>
  );
};

export default JobCard;

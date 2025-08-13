import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { applicationsAPI } from '../../api/jobs';
import JobList from '../jobs/JobList';
import type { Application, ApplicationStatus } from '../../types';
import './Dashboard.css';

interface FilterState {
  status: ApplicationStatus | 'All';
  company: string;
  jobTitle: string;
  dateRange: 'All' | 'Last 7 days' | 'Last 30 days' | 'Last 90 days';
  searchTerm: string;
}

const Dashboard: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [applications, setApplications] = useState<Application[]>([]);
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter state
  const [filters, setFilters] = useState<FilterState>({
    status: 'All',
    company: '',
    jobTitle: '',
    dateRange: 'All',
    searchTerm: ''
  });

  // Get unique companies and job titles for filter dropdowns
  const uniqueCompanies = useMemo(() => {
    const companies = applications.map(app => app.companyName);
    return Array.from(new Set(companies)).sort();
  }, [applications]);

  const uniqueJobTitles = useMemo(() => {
    const jobTitles = applications.map(app => app.jobTitle);
    return Array.from(new Set(jobTitles)).sort();
  }, [applications]);

  // Filter applications based on current filters
  const filteredApplications = useMemo(() => {
    return applications.filter(app => {
      // Status filter
      if (filters.status !== 'All' && app.status !== filters.status) {
        return false;
      }

      // Company filter
      if (filters.company && app.companyName !== filters.company) {
        return false;
      }

      // Job title filter
      if (filters.jobTitle && app.jobTitle !== filters.jobTitle) {
        return false;
      }

      // Search term filter (searches in job title and company)
      if (filters.searchTerm) {
        const searchLower = filters.searchTerm.toLowerCase();
        const matchesSearch = 
          app.jobTitle.toLowerCase().includes(searchLower) ||
          app.companyName.toLowerCase().includes(searchLower);
        if (!matchesSearch) {
          return false;
        }
      }

      // Date range filter
      if (filters.dateRange !== 'All') {
        const appDate = new Date(app.created_at);
        const now = new Date();
        const daysAgo = Math.floor((now.getTime() - appDate.getTime()) / (1000 * 60 * 60 * 24));
        
        switch (filters.dateRange) {
          case 'Last 7 days':
            if (daysAgo > 7) return false;
            break;
          case 'Last 30 days':
            if (daysAgo > 30) return false;
            break;
          case 'Last 90 days':
            if (daysAgo > 90) return false;
            break;
        }
      }

      return true;
    });
  }, [applications, filters]);

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      status: 'All',
      company: '',
      jobTitle: '',
      dateRange: 'All',
      searchTerm: ''
    });
  };

  const hasActiveFilters = filters.status !== 'All' || 
                          filters.company !== '' || 
                          filters.jobTitle !== '' || 
                          filters.dateRange !== 'All' || 
                          filters.searchTerm !== '';

  useEffect(() => {
    if (isAuthenticated) {
      loadDashboardData();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [applicationsData, statusCountsData] = await Promise.all([
        applicationsAPI.getAll(),
        applicationsAPI.getStatusCounts()
      ]);
      
      // Ensure applicationsData is an array
      setApplications(Array.isArray(applicationsData) ? applicationsData : []);
      setStatusCounts(statusCountsData || {});
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Failed to load dashboard data');
      // Set empty arrays on error
      setApplications([]);
      setStatusCounts({});
    } finally {
      setLoading(false);
    }
  };

  // Don't render dashboard if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="dashboard">
        <div className="loading">Please log in to access the dashboard.</div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Job Application Tracker</h1>
          <div className="header-actions">
            <span>Welcome, {user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : user?.email?.split('@')[0] || 'User'}</span>
            <button onClick={logout} className="logout-button">
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="dashboard-content">
          {/* Statistics Cards */}
          <section className="stats-section">
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Total Applications</h3>
                <p className="stat-number">{applications.length}</p>
              </div>
              <div className="stat-card applied">
                <h3>Applied</h3>
                <p className="stat-number">{statusCounts.Applied || 0}</p>
              </div>
              <div className="stat-card interview">
                <h3>Interviewing</h3>
                <p className="stat-number">{statusCounts.Interviewing || 0}</p>
              </div>
              <div className="stat-card rejected">
                <h3>Rejected</h3>
                <p className="stat-number">{statusCounts.Rejected || 0}</p>
              </div>
            </div>
          </section>

          {/* Action Bar */}
          <section className="action-bar">
            <button 
              onClick={() => navigate('/application/new')} 
              className="add-job-button"
            >
              + Add New Job Application
            </button>
          </section>

          {/* Filters Section */}
          <section className="filters-section">
            <div className="filters-header">
              <h3>Filter Applications</h3>
              {hasActiveFilters && (
                <button onClick={clearFilters} className="clear-filters-btn">
                  Clear All Filters ({filteredApplications.length} of {applications.length})
                </button>
              )}
            </div>
            
            <div className="filters-grid">
              {/* Search Input */}
              <div className="filter-group">
                <label htmlFor="search">Search:</label>
                <input
                  type="text"
                  id="search"
                  placeholder="Search job title or company..."
                  value={filters.searchTerm}
                  onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
                  className="filter-input"
                />
              </div>

              {/* Status Filter */}
              <div className="filter-group">
                <label htmlFor="status">Status:</label>
                <select
                  id="status"
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  className="filter-select"
                >
                  <option value="All">All Statuses</option>
                  <option value="Applied">Applied</option>
                  <option value="Interview Scheduled">Interview Scheduled</option>
                  <option value="Interviewing">Interviewing</option>
                  <option value="Offer">Offer</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              {/* Company Filter */}
              <div className="filter-group">
                <label htmlFor="company">Company:</label>
                <select
                  id="company"
                  value={filters.company}
                  onChange={(e) => handleFilterChange('company', e.target.value)}
                  className="filter-select"
                >
                  <option value="">All Companies</option>
                  {uniqueCompanies.map((company) => (
                    <option key={company} value={company}>
                      {company}
                    </option>
                  ))}
                </select>
              </div>

              {/* Job Title Filter */}
              <div className="filter-group">
                <label htmlFor="jobTitle">Job Title:</label>
                <select
                  id="jobTitle"
                  value={filters.jobTitle}
                  onChange={(e) => handleFilterChange('jobTitle', e.target.value)}
                  className="filter-select"
                >
                  <option value="">All Job Titles</option>
                  {uniqueJobTitles.map((title) => (
                    <option key={title} value={title}>
                      {title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Range Filter */}
              <div className="filter-group">
                <label htmlFor="dateRange">Date Range:</label>
                <select
                  id="dateRange"
                  value={filters.dateRange}
                  onChange={(e) => handleFilterChange('dateRange', e.target.value)}
                  className="filter-select"
                >
                  <option value="All">All Time</option>
                  <option value="Last 7 days">Last 7 days</option>
                  <option value="Last 30 days">Last 30 days</option>
                  <option value="Last 90 days">Last 90 days</option>
                </select>
              </div>
            </div>
          </section>

          {/* Error Display */}
          {error && (
            <div className="error-message">
              {error}
              <button onClick={() => setError('')} className="close-error">×</button>
            </div>
          )}

          {/* Applications List */}
          <section className="jobs-section">
            {loading ? (
              <div className="loading">Loading your job applications...</div>
            ) : (
              <>
                <div className="results-info">
                  <p>
                    Showing {filteredApplications.length} of {applications.length} applications
                    {hasActiveFilters && ' (filtered)'}
                  </p>
                </div>
                <JobList
                  applications={filteredApplications}
                  onApplicationsUpdated={loadDashboardData}
                />
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;

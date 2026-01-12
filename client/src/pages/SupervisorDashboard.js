import React, { useState, useEffect } from 'react';
import { formService } from '../services/api';

function SupervisorDashboard() {
  const [forms, setForms] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedForm, setSelectedForm] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadForms();
  }, [filter]);

  const loadForms = async () => {
    setLoading(true);
    try {
      const response = await formService.getSupervisedForms(filter);
      setForms(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load forms');
      setLoading(false);
    }
  };

  const viewDetails = async (formId) => {
    try {
      const response = await formService.getFormDetails(formId);
      setSelectedForm(response.data);
      setRejectionReason('');
    } catch (err) {
      setError('Failed to load form details');
    }
  };

  const handleApprove = async (formId) => {
    setActionLoading(true);
    try {
      await formService.approveForm(formId);
      setSelectedForm(null);
      loadForms();
      setError('');
    } catch (err) {
      setError('Failed to approve form');
    }
    setActionLoading(false);
  };

  const handleReject = async (formId) => {
    if (!rejectionReason.trim()) {
      setError('Please provide a reason for rejection');
      return;
    }
    setActionLoading(true);
    try {
      await formService.rejectForm(formId, rejectionReason);
      setSelectedForm(null);
      loadForms();
      setError('');
    } catch (err) {
      setError('Failed to reject form');
    }
    setActionLoading(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return '#27ae60';
      case 'rejected': return '#e74c3c';
      case 'pending': return '#f39c12';
      default: return '#95a5a6';
    }
  };

  if (loading) return <div style={styles.container}>Loading...</div>;

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Supervisor Dashboard</h2>
      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.filterBar}>
        <button
          onClick={() => setFilter('pending')}
          style={filter === 'pending' ? styles.activeFilterBtn : styles.filterBtn}
        >
          Pending ({forms.filter(f => f.status === 'pending').length})
        </button>
        <button
          onClick={() => setFilter('approved')}
          style={filter === 'approved' ? styles.activeFilterBtn : styles.filterBtn}
        >
          Approved
        </button>
        <button
          onClick={() => setFilter('rejected')}
          style={filter === 'rejected' ? styles.activeFilterBtn : styles.filterBtn}
        >
          Rejected
        </button>
        <button
          onClick={() => setFilter('')}
          style={filter === '' ? styles.activeFilterBtn : styles.filterBtn}
        >
          All Forms
        </button>
      </div>

      {forms.length === 0 ? (
        <div style={styles.emptyState}>
          <p>No {filter || 'forms'} forms found.</p>
        </div>
      ) : (
        <div style={styles.formsGrid}>
          {forms.map((form) => (
            <div key={form.id} style={styles.formCard}>
              <div style={styles.formHeader}>
                <h3 style={styles.formTitle}>{form.title}</h3>
                <span style={{ ...styles.status, backgroundColor: getStatusColor(form.status) }}>
                  {form.status.toUpperCase()}
                </span>
              </div>
              <p style={styles.formDescription}>{form.description}</p>
              <div style={styles.formMeta}>
                <p><strong>Submitted by:</strong> {form.submitter_name}</p>
                <p><strong>Email:</strong> {form.submitter_email}</p>
                <p><strong>Date:</strong> {new Date(form.submitted_at).toLocaleDateString()}</p>
              </div>
              <button onClick={() => viewDetails(form.id)} style={styles.viewBtn}>
                View & Review
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedForm && (
        <div style={styles.modal} onClick={() => setSelectedForm(null)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <h2>{selectedForm.title}</h2>
            <div style={styles.statusBadge}>
              Status: <span style={{ color: getStatusColor(selectedForm.status) }}>
                {selectedForm.status.toUpperCase()}
              </span>
            </div>
            <p><strong>Submitted by:</strong> {selectedForm.submitter_name} ({selectedForm.submitter_email})</p>
            <p><strong>Description:</strong></p>
            <p style={styles.description}>{selectedForm.description}</p>

            {selectedForm.fields && selectedForm.fields.length > 0 && (
              <div style={styles.fieldsSection}>
                <h3>Additional Information:</h3>
                {selectedForm.fields.map((field, index) => (
                  <p key={index}><strong>{field.field_name}:</strong> {field.field_value}</p>
                ))}
              </div>
            )}

            {selectedForm.status === 'pending' && (
              <div style={styles.actionSection}>
                <h3>Review Action</h3>
                <textarea
                  placeholder="Reason for rejection (required if rejecting)"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  style={styles.textarea}
                />
                <div style={styles.actionButtons}>
                  <button
                    onClick={() => handleApprove(selectedForm.id)}
                    style={styles.approveBtn}
                    disabled={actionLoading}
                  >
                    {actionLoading ? 'Processing...' : 'Approve'}
                  </button>
                  <button
                    onClick={() => handleReject(selectedForm.id)}
                    style={styles.rejectBtn}
                    disabled={actionLoading}
                  >
                    {actionLoading ? 'Processing...' : 'Reject'}
                  </button>
                </div>
              </div>
            )}

            {selectedForm.rejection_reason && (
              <div style={styles.rejectionReason}>
                <strong>Rejection Reason:</strong> {selectedForm.rejection_reason}
              </div>
            )}

            <button onClick={() => setSelectedForm(null)} style={styles.closeBtn}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem 1rem',
  },
  title: {
    marginBottom: '2rem',
    color: '#2c3e50',
  },
  error: {
    backgroundColor: '#fee',
    color: '#c33',
    padding: '0.75rem',
    borderRadius: '4px',
    marginBottom: '1rem',
  },
  filterBar: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '2rem',
  },
  filterBtn: {
    padding: '0.5rem 1rem',
    backgroundColor: 'white',
    color: '#2c3e50',
    border: '2px solid #ddd',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  activeFilterBtn: {
    padding: '0.5rem 1rem',
    backgroundColor: '#3498db',
    color: 'white',
    border: '2px solid #3498db',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  emptyState: {
    textAlign: 'center',
    padding: '3rem',
    backgroundColor: 'white',
    borderRadius: '8px',
    color: '#7f8c8d',
  },
  formsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
    gap: '1.5rem',
  },
  formCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
  },
  formHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'start',
    marginBottom: '1rem',
  },
  formTitle: {
    margin: 0,
    color: '#2c3e50',
    fontSize: '1.25rem',
  },
  status: {
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    color: 'white',
    fontSize: '0.75rem',
    fontWeight: 'bold',
  },
  formDescription: {
    color: '#7f8c8d',
    marginBottom: '1rem',
  },
  formMeta: {
    fontSize: '0.875rem',
    color: '#7f8c8d',
    marginBottom: '1rem',
  },
  viewBtn: {
    width: '100%',
    padding: '0.5rem',
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  modal: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    maxWidth: '600px',
    width: '90%',
    maxHeight: '80vh',
    overflow: 'auto',
  },
  statusBadge: {
    marginBottom: '1rem',
    fontSize: '1.1rem',
  },
  description: {
    padding: '1rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px',
    marginBottom: '1rem',
  },
  fieldsSection: {
    marginTop: '1rem',
    padding: '1rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px',
  },
  actionSection: {
    marginTop: '2rem',
    padding: '1rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px',
  },
  textarea: {
    width: '100%',
    minHeight: '80px',
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    marginBottom: '1rem',
    boxSizing: 'border-box',
  },
  actionButtons: {
    display: 'flex',
    gap: '1rem',
  },
  approveBtn: {
    flex: 1,
    padding: '0.75rem',
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  rejectBtn: {
    flex: 1,
    padding: '0.75rem',
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  rejectionReason: {
    backgroundColor: '#fee',
    padding: '0.75rem',
    borderRadius: '4px',
    marginTop: '1rem',
  },
  closeBtn: {
    marginTop: '1rem',
    padding: '0.5rem 1rem',
    backgroundColor: '#95a5a6',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
};

export default SupervisorDashboard;

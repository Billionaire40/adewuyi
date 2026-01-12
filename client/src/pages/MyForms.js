import React, { useState, useEffect } from 'react';
import { formService } from '../services/api';

function MyForms() {
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedForm, setSelectedForm] = useState(null);

  useEffect(() => {
    loadForms();
  }, []);

  const loadForms = async () => {
    try {
      const response = await formService.getMyForms();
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
    } catch (err) {
      setError('Failed to load form details');
    }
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
      <h2 style={styles.title}>My Submitted Forms</h2>
      {error && <div style={styles.error}>{error}</div>}

      {forms.length === 0 ? (
        <div style={styles.emptyState}>
          <p>You haven't submitted any forms yet.</p>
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
                <p><strong>Supervisor:</strong> {form.supervisor_name}</p>
                <p><strong>Submitted:</strong> {new Date(form.submitted_at).toLocaleDateString()}</p>
                {form.reviewed_at && (
                  <p><strong>Reviewed:</strong> {new Date(form.reviewed_at).toLocaleDateString()}</p>
                )}
              </div>
              {form.rejection_reason && (
                <div style={styles.rejectionReason}>
                  <strong>Rejection Reason:</strong> {form.rejection_reason}
                </div>
              )}
              <button onClick={() => viewDetails(form.id)} style={styles.viewBtn}>
                View Details
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedForm && (
        <div style={styles.modal} onClick={() => setSelectedForm(null)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <h2>{selectedForm.title}</h2>
            <p><strong>Description:</strong> {selectedForm.description}</p>
            <p><strong>Status:</strong> <span style={{ color: getStatusColor(selectedForm.status) }}>
              {selectedForm.status.toUpperCase()}
            </span></p>
            {selectedForm.fields && selectedForm.fields.length > 0 && (
              <div style={styles.fieldsSection}>
                <h3>Additional Information:</h3>
                {selectedForm.fields.map((field, index) => (
                  <p key={index}><strong>{field.field_name}:</strong> {field.field_value}</p>
                ))}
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
  rejectionReason: {
    backgroundColor: '#fee',
    padding: '0.75rem',
    borderRadius: '4px',
    marginBottom: '1rem',
    fontSize: '0.875rem',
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
  fieldsSection: {
    marginTop: '1rem',
    padding: '1rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px',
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

export default MyForms;

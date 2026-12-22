import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import Layout from '../components/Layout';
import { submitComplaint } from '../services/complaintService';
import { extractErrorMessage } from '../services/api';

export default function SubmitComplaint() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (title.trim().length < 4) {
      setError('Complaint title must be at least 4 characters long.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Please describe the issue in at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await submitComplaint({
        title: title.trim(),
        description: description.trim(),
      });
      setSuccess(`Complaint #${created.complaintId} submitted with status OPEN.`);
      setTitle('');
      setDescription('');
      setTimeout(() => navigate('/student/complaints'), 1200);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to submit complaint.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout title="Raise Complaint" subtitle="Report food quality, hygiene, temperature, or service issues">
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Submit a New Complaint</h3>
              <p className="card-subtitle">Status defaults to OPEN and is tracked until resolved</p>
            </div>
          </div>

          {error && (
            <div className="alert alert-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="alert alert-success">
              <CheckCircle2 size={18} />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="title">Complaint Title</label>
              <input
                id="title"
                className="form-input"
                placeholder="e.g., Cold dinner served after 8:30 PM"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                minLength={4}
                maxLength={200}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="description">Detailed Description</label>
              <textarea
                id="description"
                className="form-textarea"
                style={{ minHeight: 150 }}
                placeholder="Mention meal time, dining block, and what happened so the mess committee can act quickly..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                minLength={10}
                maxLength={2000}
                required
              />
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Complaint'}
              </button>
              <Link to="/student/complaints" className="btn btn-secondary">
                View My Complaints
              </Link>
            </div>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">How Complaint Tracking Works</h3>
          </div>
          <div className="alert alert-info">
            <Info size={18} style={{ flexShrink: 0 }} />
            <span>Your student ID and submission timestamp are recorded securely from your JWT session.</span>
          </div>
          <div className="timeline" style={{ marginTop: 18 }}>
            <div className="timeline-item">
              <div className="timeline-dot" />
              <div style={{ fontWeight: 700, color: '#0f172a' }}>1. OPEN</div>
              <p className="timeline-msg">Your complaint enters the mess administrator&apos;s review queue immediately.</p>
            </div>
            <div className="timeline-item">
              <div className="timeline-dot" style={{ background: '#d97706', boxShadow: '0 0 0 2px #fef3c7' }} />
              <div style={{ fontWeight: 700, color: '#0f172a' }}>2. IN PROGRESS</div>
              <p className="timeline-msg">The kitchen supervisor or admin investigates and shares an update message.</p>
            </div>
            <div className="timeline-item">
              <div className="timeline-dot" style={{ background: '#059669', boxShadow: '0 0 0 2px #d1fae5' }} />
              <div style={{ fontWeight: 700, color: '#0f172a' }}>3. RESOLVED</div>
              <p className="timeline-msg">Corrective action is completed and logged permanently in the status history.</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

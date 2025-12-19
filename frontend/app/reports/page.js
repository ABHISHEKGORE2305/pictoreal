'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { reportsAPI } from '@/lib/api';
import { useRouter } from 'next/navigation';

export default function ReportsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [reports, setReports] = useState([]);
  const [todayReports, setTodayReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    activities: [''],
    challenges: '',
    achievements: '',
    materials_used: '',
    next_day_plan: '',
  });

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    fetchReports();
    fetchTodayReports();
  }, [user]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await reportsAPI.getUserReports(user._id, { limit: 30 });
      setReports(response.data.reports || []);
    } catch (err) {
      console.error('Failed to load reports:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTodayReports = async () => {
    try {
      const response = await reportsAPI.getTodayReports();
      setTodayReports(response.data.reports || []);
    } catch (err) {
      console.error('Failed to load today\'s reports:', err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleActivityChange = (index, value) => {
    const newActivities = [...formData.activities];
    newActivities[index] = value;
    setFormData({ ...formData, activities: newActivities });
  };

  const addActivityField = () => {
    setFormData({ ...formData, activities: [...formData.activities, ''] });
  };

  const removeActivityField = (index) => {
    const newActivities = formData.activities.filter((_, i) => i !== index);
    setFormData({ ...formData, activities: newActivities });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate activities
    const validActivities = formData.activities.filter(activity => activity.trim() !== '');
    if (validActivities.length === 0) {
      alert('Please enter at least one activity');
      return;
    }

    setSubmitting(true);
    try {
      await reportsAPI.submitReport({
        user_id: user._id,
        activities: validActivities,
        challenges: formData.challenges,
        achievements: formData.achievements,
        materials_used: formData.materials_used,
        next_day_plan: formData.next_day_plan,
      });

      // Reset form
      setFormData({
        activities: [''],
        challenges: '',
        achievements: '',
        materials_used: '',
        next_day_plan: '',
      });
      setShowForm(false);
      
      // Refresh data
      fetchReports();
      fetchTodayReports();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  const hasSubmittedToday = todayReports.some(report => report.user_id === user._id);

  return (
    <div className="container-fluid">
      <div className="row mb-4">
        <div className="col-12">
          <h1 className="h2 fw-bold">Daily Reports</h1>
          <p className="text-muted">Submit and view your daily work reports</p>
        </div>
      </div>

      {/* Submit Report Button */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h5 className="card-title mb-1">Submit Daily Report</h5>
                  <p className="text-muted small mb-0">
                    {hasSubmittedToday ? (
                      <span className="text-success">
                        <i className="bi bi-check-circle me-1"></i>
                        You have already submitted today's report
                      </span>
                    ) : (
                      'Submit your report for today'
                    )}
                  </p>
                </div>
                <button
                  onClick={() => setShowForm(!showForm)}
                  className={`btn ${hasSubmittedToday ? 'btn-secondary' : 'btn-primary'}`}
                  disabled={hasSubmittedToday}
                >
                  {showForm ? 'Cancel' : 'Submit New Report'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Report Form */}
      {showForm && !hasSubmittedToday && (
        <div className="row mb-4">
          <div className="col-12">
            <div className="card shadow-sm">
              <div className="card-body">
                <h5 className="card-title mb-4">Today's Report</h5>
                
                <form onSubmit={handleSubmit}>
                  {/* Activities */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold">Today's Activities *</label>
                    {formData.activities.map((activity, index) => (
                      <div key={index} className="input-group mb-2">
                        <input
                          type="text"
                          className="form-control"
                          placeholder={`Activity ${index + 1}`}
                          value={activity}
                          onChange={(e) => handleActivityChange(index, e.target.value)}
                          required
                        />
                        {formData.activities.length > 1 && (
                          <button
                            type="button"
                            className="btn btn-outline-danger"
                            onClick={() => removeActivityField(index)}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm"
                      onClick={addActivityField}
                    >
                      <i className="bi bi-plus me-1"></i>
                      Add Activity
                    </button>
                  </div>

                  {/* Challenges */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold">Challenges Faced</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      name="challenges"
                      value={formData.challenges}
                      onChange={handleInputChange}
                      placeholder="Describe any challenges you faced today..."
                    />
                  </div>

                  {/* Achievements */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold">Achievements</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      name="achievements"
                      value={formData.achievements}
                      onChange={handleInputChange}
                      placeholder="Describe your achievements for today..."
                    />
                  </div>

                  {/* Materials Used */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold">Materials Used</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      name="materials_used"
                      value={formData.materials_used}
                      onChange={handleInputChange}
                      placeholder="List any materials or resources used..."
                    />
                  </div>

                  {/* Next Day Plan */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold">Plan for Tomorrow</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      name="next_day_plan"
                      value={formData.next_day_plan}
                      onChange={handleInputChange}
                      placeholder="What are your plans for tomorrow?..."
                    />
                  </div>

                  <div className="d-flex gap-2">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Submitting...
                        </>
                      ) : (
                        'Submit Report'
                      )}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setShowForm(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Today's Reports */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card shadow-sm">
            <div className="card-header bg-light">
              <h5 className="card-title mb-0">
                <i className="bi bi-calendar-day me-2"></i>
                Today's Reports ({todayReports.length})
              </h5>
            </div>
            <div className="card-body">
              {todayReports.length > 0 ? (
                <div className="row g-3">
                  {todayReports.map((report) => (
                    <div key={report._id} className="col-md-6 col-lg-4">
                      <div className="card h-100 border">
                        <div className="card-body">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <h6 className="card-title mb-0">{report.user_name}</h6>
                            <small className="text-muted">
                              {new Date(report.created_at).toLocaleTimeString()}
                            </small>
                          </div>
                          <p className="card-text small text-muted mb-2">
                            <strong>Activities:</strong> {report.activities.slice(0, 2).join(', ')}
                            {report.activities.length > 2 && '...'}
                          </p>
                          {report.challenges && (
                            <p className="card-text small mb-2">
                              <strong>Challenges:</strong> {report.challenges.substring(0, 60)}...
                            </p>
                          )}
                          <div className="mt-2">
                            <small className="text-muted">
                              {report.activities.length} activities
                            </small>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <i className="bi bi-journal-x text-muted fs-1"></i>
                  <p className="mt-2 text-muted">No reports submitted today</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Report History */}
      <div className="row">
        <div className="col-12">
          <div className="card shadow-sm">
            <div className="card-header bg-light">
              <h5 className="card-title mb-0">
                <i className="bi bi-clock-history me-2"></i>
                Report History
              </h5>
            </div>
            <div className="card-body">
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              ) : reports.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Activities</th>
                        <th>Challenges</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reports.map((report) => (
                        <tr key={report._id}>
                          <td>
                            <strong>{report.date}</strong>
                            <br />
                            <small className="text-muted">
                              {new Date(report.created_at).toLocaleTimeString()}
                            </small>
                          </td>
                          <td>
                            <small>
                              {report.activities.slice(0, 2).map((activity, idx) => (
                                <span key={idx} className="badge bg-light text-dark me-1 mb-1">
                                  {activity.substring(0, 20)}
                                  {activity.length > 20 && '...'}
                                </span>
                              ))}
                              {report.activities.length > 2 && (
                                <span className="badge bg-secondary">
                                  +{report.activities.length - 2} more
                                </span>
                              )}
                            </small>
                          </td>
                          <td>
                            <small className="text-muted">
                              {report.challenges ? (
                                report.challenges.substring(0, 40)
                              ) : (
                                'No challenges'
                              )}
                              {report.challenges && report.challenges.length > 40 && '...'}
                            </small>
                          </td>
                          <td>
                            <span className="badge bg-success">Submitted</span>
                          </td>
                          <td>
                            <button
                              className="btn btn-sm btn-outline-primary"
                              data-bs-toggle="modal"
                              data-bs-target={`#reportModal-${report._id}`}
                            >
                              View
                            </button>
                            
                            {/* Report Detail Modal */}
                            <div className="modal fade" id={`reportModal-${report._id}`} tabIndex="-1">
                              <div className="modal-dialog modal-lg">
                                <div className="modal-content">
                                  <div className="modal-header">
                                    <h5 className="modal-title">Report Details - {report.date}</h5>
                                    <button type="button" className="btn-close" data-bs-dismiss="modal"></button>
                                  </div>
                                  <div className="modal-body">
                                    <div className="mb-3">
                                      <h6>Activities</h6>
                                      <ul className="list-group">
                                        {report.activities.map((activity, idx) => (
                                          <li key={idx} className="list-group-item">
                                            {activity}
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                    
                                    {report.challenges && (
                                      <div className="mb-3">
                                        <h6>Challenges</h6>
                                        <p className="text-muted">{report.challenges}</p>
                                      </div>
                                    )}
                                    
                                    {report.achievements && (
                                      <div className="mb-3">
                                        <h6>Achievements</h6>
                                        <p className="text-muted">{report.achievements}</p>
                                      </div>
                                    )}
                                    
                                    {report.materials_used && (
                                      <div className="mb-3">
                                        <h6>Materials Used</h6>
                                        <p className="text-muted">{report.materials_used}</p>
                                      </div>
                                    )}
                                    
                                    {report.next_day_plan && (
                                      <div className="mb-3">
                                        <h6>Plan for Next Day</h6>
                                        <p className="text-muted">{report.next_day_plan}</p>
                                      </div>
                                    )}
                                    
                                    <div className="mt-3">
                                      <small className="text-muted">
                                        Submitted at: {new Date(report.created_at).toLocaleString()}
                                      </small>
                                    </div>
                                  </div>
                                  <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">
                                      Close
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-5">
                  <i className="bi bi-journal-x text-muted fs-1"></i>
                  <p className="mt-2 text-muted">No report history found</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { leaveAPI } from '@/lib/api';
import { useRouter } from 'next/navigation';

export default function LeavePage() {
  const { user } = useAuth();
  const router = useRouter();
  const [leaves, setLeaves] = useState([]);
  const [allLeaves, setAllLeaves] = useState([]); // For admin
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    start_date: '',
    end_date: '',
    reason: '',
    leave_type: 'casual',
  });
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    fetchLeaves();
    if (user.role === 'admin') {
      fetchAllLeaves();
    }
  }, [user]);

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const response = await leaveAPI.getUserLeaves(user._id, { limit: 50 });
      setLeaves(response.data.leave_requests || []);
    } catch (err) {
      console.error('Failed to load leaves:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllLeaves = async () => {
    try {
      const response = await leaveAPI.getAllLeaves({ limit: 50 });
      setAllLeaves(response.data.leave_requests || []);
    } catch (err) {
      console.error('Failed to load all leaves:', err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.start_date || !formData.end_date) {
      alert('Please select start and end dates');
      return;
    }

    const startDate = new Date(formData.start_date);
    const endDate = new Date(formData.end_date);
    
    if (startDate > endDate) {
      alert('Start date must be before end date');
      return;
    }

    if (startDate < new Date()) {
      alert('Start date cannot be in the past');
      return;
    }

    try {
      await leaveAPI.applyLeave({
        ...formData,
        user_id: user._id,
      });

      // Reset form
      setFormData({
        start_date: '',
        end_date: '',
        reason: '',
        leave_type: 'casual',
      });
      setShowForm(false);
      
      // Refresh data
      fetchLeaves();
      if (user.role === 'admin') {
        fetchAllLeaves();
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to submit leave request');
    }
  };

  const handleUpdateStatus = async (leaveId, status) => {
    // if (!window.confirm(`Are you sure you want to ${status} this leave?`)) {
    //   return;
    // }

    try {
      await leaveAPI.updateLeaveStatus(leaveId, { status });
      fetchLeaves();
      fetchAllLeaves();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update leave status');
    }
  };

  const handleCancelLeave = async (leaveId) => {
    if (!window.confirm('Are you sure you want to cancel this leave request?')) {
      return;
    }

    try {
      await leaveAPI.cancelLeave(leaveId, { user_id: user._id });
      fetchLeaves();
      fetchAllLeaves();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to cancel leave request');
    }
  };

  const filteredLeaves = leaves.filter((leave) => {
    if (filter === 'all') return true;
    return leave.status === filter;
  });

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-warning',
      approved: 'bg-success',
      rejected: 'bg-danger',
      cancelled: 'bg-secondary',
    };
    return badges[status] || 'bg-secondary';
  };

  const getLeaveTypeBadge = (type) => {
    const badges = {
      casual: 'bg-info',
      sick: 'bg-danger',
      annual: 'bg-primary',
      maternity: 'bg-success',
      paternity: 'bg-success',
      other: 'bg-secondary',
    };
    return badges[type] || 'bg-secondary';
  };

  return (
    <div className="container-fluid">
      <div className="row mb-4">
        <div className="col-12">
          <h1 className="h2 fw-bold">Leave Management</h1>
          <p className="text-muted">Apply for leave and track your requests</p>
        </div>
      </div>

      {/* Apply Leave Button */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h5 className="card-title mb-1">Apply for Leave</h5>
                  <p className="text-muted small mb-0">
                    Submit a new leave request
                  </p>
                </div>
                <button
                  onClick={() => setShowForm(!showForm)}
                  className="btn btn-primary"
                >
                  {showForm ? 'Cancel' : 'Apply for Leave'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Leave Application Form */}
      {showForm && (
        <div className="row mb-4">
          <div className="col-12">
            <div className="card shadow-sm">
              <div className="card-body">
                <h5 className="card-title mb-4">New Leave Request</h5>
                
                <form onSubmit={handleSubmit}>
                  <div className="row mb-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Leave Type</label>
                      <select
                        className="form-select"
                        name="leave_type"
                        value={formData.leave_type}
                        onChange={handleInputChange}
                      >
                        <option value="casual">Casual Leave</option>
                        <option value="sick">Sick Leave</option>
                        <option value="annual">Annual Leave</option>
                        <option value="maternity">Maternity Leave</option>
                        <option value="paternity">Paternity Leave</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="row mb-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Start Date *</label>
                      <input
                        type="date"
                        className="form-control"
                        name="start_date"
                        value={formData.start_date}
                        onChange={handleInputChange}
                        required
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">End Date *</label>
                      <input
                        type="date"
                        className="form-control"
                        name="end_date"
                        value={formData.end_date}
                        onChange={handleInputChange}
                        required
                        min={formData.start_date}
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold">Reason</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      name="reason"
                      value={formData.reason}
                      onChange={handleInputChange}
                      placeholder="Please provide a reason for your leave..."
                      required
                    />
                  </div>

                  <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-primary">
                      Submit Request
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

      {/* Admin Panel - All Leaves */}
      {user.role === 'admin' && (
        <div className="row mb-4">
          <div className="col-12">
            <div className="card shadow-sm">
              <div className="card-header bg-light">
                <h5 className="card-title mb-0">
                  <i className="bi bi-people me-2"></i>
                  All Leave Requests
                </h5>
              </div>
              <div className="card-body">
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Employee</th>
                        <th>Type</th>
                        <th>Dates</th>
                        <th>Reason</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allLeaves.map((leave) => (
                        <tr key={leave._id}>
                          <td>
                            <strong>{leave.user_name}</strong>
                            <br />
                            <small className="text-muted">{leave.user_role}</small>
                          </td>
                          <td>
                            <span className={`badge ${getLeaveTypeBadge(leave.leave_type)}`}>
                              {leave.leave_type}
                            </span>
                          </td>
                          <td>
                            {new Date(leave.start_date).toLocaleDateString()}
                            <br />
                            <small className="text-muted">to</small>
                            <br />
                            {new Date(leave.end_date).toLocaleDateString()}
                          </td>
                          <td>
                            <small className="text-muted">
                              {leave.reason.substring(0, 40)}
                              {leave.reason.length > 40 && '...'}
                            </small>
                          </td>
                          <td>
                            <span className={`badge ${getStatusBadge(leave.status)}`}>
                              {leave.status}
                            </span>
                          </td>
                          <td>
                            <div className="btn-group" role="group">
                              {leave.status === 'pending' && (
                                <>
                                  <button
                                    className="btn btn-sm btn-success"
                                    onClick={() => handleUpdateStatus(leave._id, 'approved')}
                                  >
                                    Approve
                                  </button>
                                  <button
                                    className="btn btn-sm btn-danger"
                                    onClick={() => handleUpdateStatus(leave._id, 'rejected')}
                                  >
                                    Reject
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                      {allLeaves.length === 0 && (
                        <tr>
                          <td colSpan="6" className="text-center py-4">
                            <i className="bi bi-calendar-x text-muted fs-1"></i>
                            <p className="mt-2 text-muted">No leave requests found</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* My Leave Requests */}
      <div className="row">
        <div className="col-12">
          <div className="card shadow-sm">
            <div className="card-header bg-light">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="card-title mb-0">
                  <i className="bi bi-clock-history me-2"></i>
                  My Leave Requests
                </h5>
                <div className="btn-group" role="group">
                  <button
                    type="button"
                    className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => setFilter('all')}
                  >
                    All
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${filter === 'pending' ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => setFilter('pending')}
                  >
                    Pending
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${filter === 'approved' ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => setFilter('approved')}
                  >
                    Approved
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${filter === 'rejected' ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => setFilter('rejected')}
                  >
                    Rejected
                  </button>
                </div>
              </div>
            </div>
            <div className="card-body">
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              ) : filteredLeaves.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>Dates</th>
                        <th>Duration</th>
                        <th>Reason</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLeaves.map((leave) => {
                        const start = new Date(leave.start_date);
                        const end = new Date(leave.end_date);
                        const duration = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

                        return (
                          <tr key={leave._id}>
                            <td>
                              <span className={`badge ${getLeaveTypeBadge(leave.leave_type)}`}>
                                {leave.leave_type}
                              </span>
                            </td>
                            <td>
                              <div>
                                {start.toLocaleDateString()} 
                                <small className="text-muted mx-1">to</small>
                                {end.toLocaleDateString()}
                              </div>
                              <small className="text-muted">
                                Applied: {new Date(leave.applied_date).toLocaleDateString()}
                              </small>
                            </td>
                            <td>
                              <strong>{duration} day{duration > 1 ? 's' : ''}</strong>
                            </td>
                            <td>
                              <small className="text-muted">
                                {leave.reason.substring(0, 50)}
                                {leave.reason.length > 50 && '...'}
                              </small>
                            </td>
                            <td>
                              <span className={`badge ${getStatusBadge(leave.status)}`}>
                                {leave.status}
                              </span>
                              {leave.admin_remarks && (
                                <small className="d-block text-muted">
                                  {leave.admin_remarks}
                                </small>
                              )}
                            </td>
                            <td>
                              {leave.status === 'pending' && (
                                <button
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => handleCancelLeave(leave._id)}
                                >
                                  Cancel
                                </button>
                              )}
                              {leave.status === 'approved' && new Date(leave.start_date) > new Date() && (
                                <button
                                  className="btn btn-sm btn-outline-warning"
                                  onClick={() => handleCancelLeave(leave._id)}
                                >
                                  Cancel
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-5">
                  <i className="bi bi-calendar-x text-muted fs-1"></i>
                  <p className="mt-2 text-muted">No leave requests found</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
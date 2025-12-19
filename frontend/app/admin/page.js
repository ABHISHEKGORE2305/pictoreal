'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { dashboardAPI, attendanceAPI, reportsAPI } from '@/lib/api';
import { useRouter } from 'next/navigation';

export default function AdminPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      router.push('/dashboard');
      return;
    }

    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await dashboardAPI.getAdminDashboard();
      setDashboardData(response.data);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3 text-muted">Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      <div className="row mb-4">
        <div className="col-12">
          <h1 className="h2 fw-bold">Admin Dashboard</h1>
          <p className="text-muted">
            Welcome, Administrator. Manage and monitor the attendance system.
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="row g-4 mb-4">
        <div className="col-xl-3 col-md-6">
          <div className="card bg-primary text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title text-white-50 mb-1">Total Users</h6>
                  <h2 className="mb-0">{dashboardData?.stats?.total_users || 0}</h2>
                </div>
                <i className="bi bi-people fs-1 opacity-50"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6">
          <div className="card bg-success text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title text-white-50 mb-1">Present Today</h6>
                  <h2 className="mb-0">{dashboardData?.stats?.present_today || 0}</h2>
                </div>
                <i className="bi bi-check-circle fs-1 opacity-50"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6">
          <div className="card bg-warning text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title text-white-50 mb-1">Pending Leaves</h6>
                  <h2 className="mb-0">{dashboardData?.stats?.pending_leaves || 0}</h2>
                </div>
                <i className="bi bi-calendar-x fs-1 opacity-50"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6">
          <div className="card bg-info text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title text-white-50 mb-1">Today's Reports</h6>
                  <h2 className="mb-0">{dashboardData?.stats?.reports_today || 0}</h2>
                </div>
                <i className="bi bi-journal-text fs-1 opacity-50"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="row mb-4">
        <div className="col-12">
          <ul className="nav nav-tabs" id="adminTab" role="tablist">
            <li className="nav-item" role="presentation">
              <button
                className={`nav-link ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveTab('overview')}
              >
                <i className="bi bi-speedometer2 me-2"></i>
                Overview
              </button>
            </li>
            <li className="nav-item" role="presentation">
              <button
                className={`nav-link ${activeTab === 'attendance' ? 'active' : ''}`}
                onClick={() => setActiveTab('attendance')}
              >
                <i className="bi bi-clock-history me-2"></i>
                Attendance
              </button>
            </li>
            <li className="nav-item" role="presentation">
              <button
                className={`nav-link ${activeTab === 'reports' ? 'active' : ''}`}
                onClick={() => setActiveTab('reports')}
              >
                <i className="bi bi-journal-text me-2"></i>
                Reports
              </button>
            </li>
            <li className="nav-item" role="presentation">
              <button
                className={`nav-link ${activeTab === 'leaves' ? 'active' : ''}`}
                onClick={() => setActiveTab('leaves')}
              >
                <i className="bi bi-calendar-event me-2"></i>
                Leaves
              </button>
            </li>
          </ul>

          <div className="tab-content mt-4">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="tab-pane fade show active">
                <div className="row g-4">
                  <div className="col-lg-8">
                    <div className="card shadow-sm">
                      <div className="card-header bg-light">
                        <h5 className="card-title mb-0">
                          <i className="bi bi-activity me-2"></i>
                          Recent Activity
                        </h5>
                      </div>
                      <div className="card-body">
                        <div className="table-responsive">
                          <table className="table table-hover">
                            <thead>
                              <tr>
                                <th>Time</th>
                                <th>User</th>
                                <th>Activity</th>
                                <th>Details</th>
                              </tr>
                            </thead>
                            <tbody>
                              {dashboardData?.recent_activities?.attendance?.map((record) => (
                                <tr key={record._id}>
                                  <td>
                                    <small>
                                      {new Date(record.check_in || record.check_out).toLocaleTimeString()}
                                    </small>
                                  </td>
                                  <td>
                                    <strong>{record.user_name}</strong>
                                  </td>
                                  <td>
                                    <span className={`badge ${
                                      record.check_in && !record.check_out ? 'bg-success' :
                                      record.check_out ? 'bg-warning' : 'bg-secondary'
                                    }`}>
                                      {record.check_in && !record.check_out ? 'Checked In' :
                                       record.check_out ? 'Checked Out' : 'Unknown'}
                                    </span>
                                  </td>
                                  <td>
                                    <small className="text-muted">
                                      {record.location ? 'With location' : 'No location'}
                                    </small>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-lg-4">
                    <div className="card shadow-sm">
                      <div className="card-header bg-light">
                        <h5 className="card-title mb-0">
                          <i className="bi bi-info-circle me-2"></i>
                          Quick Stats
                        </h5>
                      </div>
                      <div className="card-body">
                        <ul className="list-group list-group-flush">
                          <li className="list-group-item d-flex justify-content-between align-items-center">
                            Absent Today
                            <span className="badge bg-danger">
                              {dashboardData?.stats?.absent_today || 0}
                            </span>
                          </li>
                          <li className="list-group-item d-flex justify-content-between align-items-center">
                            Working Hours
                            <span className="badge bg-info">8hrs avg</span>
                          </li>
                          <li className="list-group-item d-flex justify-content-between align-items-center">
                            Current Month
                            <span className="badge bg-primary">
                              {new Date().toLocaleDateString('en-US', { month: 'long' })}
                            </span>
                          </li>
                          <li className="list-group-item d-flex justify-content-between align-items-center">
                            System Status
                            <span className="badge bg-success">Online</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Attendance Tab */}
            {activeTab === 'attendance' && (
              <div className="tab-pane fade show active">
                <div className="card shadow-sm">
                  <div className="card-body">
                    <h5 className="card-title mb-4">Today's Attendance Details</h5>
                    <div className="table-responsive">
                      <table className="table table-hover">
                        <thead>
                          <tr>
                            <th>User</th>
                            <th>Check In</th>
                            <th>Check Out</th>
                            <th>Hours</th>
                            <th>Status</th>
                            <th>Location</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dashboardData?.recent_activities?.attendance?.map((record) => {
                            const checkIn = record.check_in ? new Date(record.check_in) : null;
                            const checkOut = record.check_out ? new Date(record.check_out) : null;
                            let hours = 0;
                            
                            if (checkIn && checkOut) {
                              hours = (checkOut - checkIn) / (1000 * 60 * 60);
                            }

                            return (
                              <tr key={record._id}>
                                <td>
                                  <strong>{record.user_name}</strong>
                                </td>
                                <td>
                                  {checkIn ? checkIn.toLocaleTimeString() : (
                                    <span className="text-muted">--:--</span>
                                  )}
                                </td>
                                <td>
                                  {checkOut ? checkOut.toLocaleTimeString() : (
                                    <span className="text-muted">--:--</span>
                                  )}
                                </td>
                                <td>
                                  {hours > 0 ? `${hours.toFixed(2)}h` : '-'}
                                </td>
                                <td>
                                  <span className={`badge ${
                                    !record.check_out && record.check_in ? 'bg-success' :
                                    record.check_out ? 'bg-warning' : 'bg-danger'
                                  }`}>
                                    {!record.check_out && record.check_in ? 'Present' :
                                     record.check_out ? 'Checked Out' : 'Absent'}
                                  </span>
                                </td>
                                <td>
                                  <small className="text-muted">
                                    {record.location ? 'Recorded' : 'N/A'}
                                  </small>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Reports Tab */}
            {activeTab === 'reports' && (
              <div className="tab-pane fade show active">
                <div className="card shadow-sm">
                  <div className="card-body">
                    <h5 className="card-title mb-4">Today's Reports</h5>
                    <div className="row g-3">
                      {dashboardData?.recent_activities?.reports?.map((report) => (
                        <div key={report._id} className="col-md-6">
                          <div className="card border h-100">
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
                                  <strong>Challenges:</strong> {report.challenges.substring(0, 80)}...
                                </p>
                              )}
                              <div className="mt-3">
                                <button
                                  className="btn btn-sm btn-outline-primary"
                                  data-bs-toggle="modal"
                                  data-bs-target={`#adminReportModal-${report._id}`}
                                >
                                  View Full Report
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Report Detail Modal */}
                          <div className="modal fade" id={`adminReportModal-${report._id}`} tabIndex="-1">
                            <div className="modal-dialog modal-lg">
                              <div className="modal-content">
                                <div className="modal-header">
                                  <h5 className="modal-title">
                                    Report by {report.user_name} - {report.date}
                                  </h5>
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
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Leaves Tab */}
            {activeTab === 'leaves' && (
              <div className="tab-pane fade show active">
                <div className="card shadow-sm">
                  <div className="card-body">
                    <h5 className="card-title mb-4">Pending Leave Requests</h5>
                    <div className="table-responsive">
                      <table className="table table-hover">
                        <thead>
                          <tr>
                            <th>Employee</th>
                            <th>Type</th>
                            <th>Dates</th>
                            <th>Duration</th>
                            <th>Reason</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dashboardData?.recent_activities?.leaves?.map((leave) => {
                            const start = new Date(leave.start_date);
                            const end = new Date(leave.end_date);
                            const duration = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

                            return (
                              <tr key={leave._id}>
                                <td>
                                  <strong>{leave.user_name}</strong>
                                  <br />
                                  <small className="text-muted">{leave.user_role}</small>
                                </td>
                                <td>
                                  <span className={`badge ${
                                    leave.leave_type === 'casual' ? 'bg-info' :
                                    leave.leave_type === 'sick' ? 'bg-danger' :
                                    leave.leave_type === 'annual' ? 'bg-primary' : 'bg-secondary'
                                  }`}>
                                    {leave.leave_type}
                                  </span>
                                </td>
                                <td>
                                  {start.toLocaleDateString()} 
                                  <br />
                                  <small className="text-muted">to</small>
                                  <br />
                                  {end.toLocaleDateString()}
                                </td>
                                <td>
                                  <strong>{duration} day{duration > 1 ? 's' : ''}</strong>
                                </td>
                                <td>
                                  <small className="text-muted">
                                    {leave.reason.substring(0, 60)}
                                    {leave.reason.length > 60 && '...'}
                                  </small>
                                </td>
                                <td>
                                  <div className="btn-group" role="group">
                                    <button
                                      className="btn btn-sm btn-success"
                                      onClick={() => {
                                        // Handle approve
                                      }}
                                    >
                                      Approve
                                    </button>
                                    <button
                                      className="btn btn-sm btn-danger"
                                      onClick={() => {
                                        // Handle reject
                                      }}
                                    >
                                      Reject
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { attendanceAPI } from '@/lib/api';
import { useRouter } from 'next/navigation';

export default function AttendancePage() {
  const { user } = useAuth();
  const router = useRouter();
  const [attendance, setAttendance] = useState([]);
  const [todayAttendance, setTodayAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    fetchAttendance();
    fetchTodayAttendance();
  }, [user]);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const response = await attendanceAPI.getUserAttendance(user._id, { limit: 50 });
      setAttendance(response.data.attendance || []);
    } catch (err) {
      setError('Failed to load attendance history');
    } finally {
      setLoading(false);
    }
  };

  const fetchTodayAttendance = async () => {
    try {
      const response = await attendanceAPI.getTodayAttendance();
      setTodayAttendance(response.data.attendance || []);
    } catch (err) {
      console.error('Failed to load today\'s attendance:', err);
    }
  };

  const handleCheckIn = async () => {
    try {
      // Get user location
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const location = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            };
            
            await attendanceAPI.checkIn({
              user_id: user._id,
              location: JSON.stringify(location),
            });
            
            fetchAttendance();
            fetchTodayAttendance();
          },
          async () => {
            await attendanceAPI.checkIn({
              user_id: user._id,
            });
            fetchAttendance();
            fetchTodayAttendance();
          }
        );
      } else {
        await attendanceAPI.checkIn({
          user_id: user._id,
        });
        fetchAttendance();
        fetchTodayAttendance();
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Check-in failed');
    }
  };

  const handleCheckOut = async () => {
    try {
      await attendanceAPI.checkOut({
        user_id: user._id,
      });
      fetchAttendance();
      fetchTodayAttendance();
    } catch (err) {
      setError(err.response?.data?.error || 'Check-out failed');
    }
  };

  const filteredAttendance = attendance.filter((record) => {
    if (filter === 'present') return record.check_in;
    if (filter === 'absent') return !record.check_in;
    return true;
  });

  return (
    <div className="container-fluid">
      <div className="row mb-4">
        <div className="col-12">
          <h1 className="h2 fw-bold">Attendance Management</h1>
          <p className="text-muted">Track your daily check-ins and check-outs</p>
        </div>
      </div>

      {/* Today's Summary */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-md-8">
                  <h5 className="card-title mb-1">Today's Attendance</h5>
                  <p className="text-muted small mb-0">
                    {new Date().toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div className="col-md-4 text-end">
                  <div className="d-flex gap-2 justify-content-end">
                    <button
                      onClick={handleCheckIn}
                      className="btn btn-success"
                      disabled={attendance.some(a => 
                        a.date === new Date().toISOString().split('T')[0] && 
                        !a.check_out
                      )}
                    >
                      <i className="bi bi-box-arrow-in-right me-2"></i>
                      Check In
                    </button>
                    <button
                      onClick={handleCheckOut}
                      className="btn btn-warning"
                      disabled={!attendance.some(a => 
                        a.date === new Date().toISOString().split('T')[0] && 
                        !a.check_out
                      )}
                    >
                      <i className="bi bi-box-arrow-left me-2"></i>
                      Check Out
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Attendance Table */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card shadow-sm">
            <div className="card-header bg-light">
              <h5 className="card-title mb-0">
                <i className="bi bi-people me-2"></i>
                Today's Attendance ({todayAttendance.length} present)
              </h5>
            </div>
            <div className="card-body">
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Check In</th>
                      <th>Check Out</th>
                      <th>Status</th>
                      <th>Location</th>
                    </tr>
                  </thead>
                  <tbody>
                    {todayAttendance.map((record) => (
                      <tr key={record._id}>
                        <td>
                          <strong>{record.user_name}</strong>
                        </td>
                        <td>
                          {record.check_in ? (
                            new Date(record.check_in).toLocaleTimeString()
                          ) : (
                            <span className="text-muted">--:--</span>
                          )}
                        </td>
                        <td>
                          {record.check_out ? (
                            new Date(record.check_out).toLocaleTimeString()
                          ) : (
                            <span className="text-muted">--:--</span>
                          )}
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
                            {record.location ? 'Recorded' : 'Not available'}
                          </small>
                        </td>
                      </tr>
                    ))}
                    {todayAttendance.length === 0 && (
                      <tr>
                        <td colSpan="5" className="text-center py-4">
                          <i className="bi bi-calendar-x text-muted fs-1"></i>
                          <p className="mt-2 text-muted">No attendance records for today</p>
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

      {/* Attendance History */}
      <div className="row">
        <div className="col-12">
          <div className="card shadow-sm">
            <div className="card-header bg-light">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="card-title mb-0">
                  <i className="bi bi-clock-history me-2"></i>
                  Attendance History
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
                    className={`btn btn-sm ${filter === 'present' ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => setFilter('present')}
                  >
                    Present
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${filter === 'absent' ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => setFilter('absent')}
                  >
                    Absent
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
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Day</th>
                        <th>Check In</th>
                        <th>Check Out</th>
                        <th>Hours</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAttendance.map((record) => {
                        const checkIn = record.check_in ? new Date(record.check_in) : null;
                        const checkOut = record.check_out ? new Date(record.check_out) : null;
                        
                        let hours = 0;
                        if (checkIn && checkOut) {
                          hours = (checkOut - checkIn) / (1000 * 60 * 60);
                        }

                        return (
                          <tr key={record._id}>
                            <td>
                              <strong>{record.date}</strong>
                            </td>
                            <td>
                              {checkIn ? checkIn.toLocaleDateString('en-US', { weekday: 'short' }) : '-'}
                            </td>
                            <td>
                              {checkIn ? checkIn.toLocaleTimeString([], { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              }) : (
                                <span className="text-muted">--:--</span>
                              )}
                            </td>
                            <td>
                              {checkOut ? checkOut.toLocaleTimeString([], { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              }) : (
                                <span className="text-muted">--:--</span>
                              )}
                            </td>
                            <td>
                              {hours > 0 ? `${hours.toFixed(2)}h` : (
                                <span className="text-muted">-</span>
                              )}
                            </td>
                            <td>
                              <span className={`badge ${
                                record.check_in && !record.check_out ? 'bg-success' :
                                record.check_out ? 'bg-warning' : 'bg-danger'
                              }`}>
                                {record.check_in && !record.check_out ? 'Present' :
                                 record.check_out ? 'Checked Out' : 'Absent'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                      {filteredAttendance.length === 0 && (
                        <tr>
                          <td colSpan="6" className="text-center py-4">
                            <i className="bi bi-calendar-x text-muted fs-1"></i>
                            <p className="mt-2 text-muted">No attendance records found</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
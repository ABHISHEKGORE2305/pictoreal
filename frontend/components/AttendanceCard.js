'use client';
export default function AttendanceCard({ 
  todayAttendance, 
  todayStatus, 
  onCheckIn, 
  onCheckOut,
  user 
}) {
  const getStatusBadge = () => {
    switch (todayStatus) {
      case 'checked_in':
        return <span className="badge bg-success">Checked In</span>;
      case 'checked_out':
        return <span className="badge bg-warning">Checked Out</span>;
      default:
        return <span className="badge bg-secondary">Absent</span>;
    }
  };

  const getCheckInTime = () => {
    if (todayAttendance?.check_in) {
      return new Date(todayAttendance.check_in).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    return '--:--';
  };

  const getCheckOutTime = () => {
    if (todayAttendance?.check_out) {
      return new Date(todayAttendance.check_out).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    return '--:--';
  };

  const getLocation = () => {
    if (todayAttendance?.location) {
      try {
        const location = JSON.parse(todayAttendance.location);
        return `Lat: ${location.latitude.toFixed(4)}, Long: ${location.longitude.toFixed(4)}`;
      } catch {
        return 'Location not available';
      }
    }
    return 'Location not available';
  };

  return (
    <div className="card shadow-sm border-0 h-100">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h5 className="card-title mb-0">
            <i className="bi bi-clock-history me-2"></i>
            Today's Attendance
          </h5>
          {getStatusBadge()}
        </div>

        <div className="text-center mb-4">
          <div className="display-6 fw-bold mb-2">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </div>
        </div>

        <div className="row text-center mb-4">
          <div className="col-6">
            <div className="p-3 bg-light rounded">
              <div className="text-muted small mb-1">Check In</div>
              <div className="h4 fw-bold text-primary">{getCheckInTime()}</div>
            </div>
          </div>
          <div className="col-6">
            <div className="p-3 bg-light rounded">
              <div className="text-muted small mb-1">Check Out</div>
              <div className="h4 fw-bold text-warning">{getCheckOutTime()}</div>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <div className="d-flex align-items-center mb-2">
            <i className="bi bi-geo-alt text-muted me-2"></i>
            <span className="small text-muted">Location</span>
          </div>
          <div className="ps-4">
            <small className="text-muted">{getLocation()}</small>
          </div>
        </div>

        <div className="d-grid gap-2">
          {!todayAttendance && (
            <button
              onClick={onCheckIn}
              className="btn btn-success btn-lg"
            >
              <i className="bi bi-box-arrow-in-right me-2"></i>
              Check In
            </button>
          )}

          {todayAttendance && !todayAttendance.check_out && (
            <button
              onClick={onCheckOut}
              className="btn btn-warning btn-lg"
            >
              <i className="bi bi-box-arrow-left me-2"></i>
              Check Out
            </button>
          )}

          {todayAttendance && todayAttendance.check_out && (
            <button className="btn btn-secondary btn-lg" disabled>
              <i className="bi bi-check-circle me-2"></i>
              Attendance Completed
            </button>
          )}
        </div>

        <div className="mt-4 pt-3 border-top">
          <small className="text-muted">
            <i className="bi bi-info-circle me-1"></i>
            Note: Check-in is required daily. Location is recorded for verification.
          </small>
        </div>
      </div>
    </div>
  );
}
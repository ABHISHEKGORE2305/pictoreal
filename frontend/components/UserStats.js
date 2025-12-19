'use client';
export default function UserStats({ stats }) {
  const calculatePercentage = (value, total) => {
    if (!total || total === 0) return 0;
    return Math.round((value / total) * 100);
  };

  return (
    <div className="card shadow-sm border-0 h-100">
      <div className="card-body">
        <h5 className="card-title mb-4">
          <i className="bi bi-graph-up me-2"></i>
          Monthly Statistics
        </h5>

        <div className="row">
          <div className="col-md-6 mb-4">
            <div className="card bg-primary text-white">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="card-title text-white-50 mb-1">Working Days</h6>
                    <h2 className="mb-0">{stats?.working_days || 0}</h2>
                  </div>
                  <i className="bi bi-calendar-check fs-1 opacity-50"></i>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-6 mb-4">
            <div className="card bg-success text-white">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="card-title text-white-50 mb-1">Present Days</h6>
                    <h2 className="mb-0">{stats?.present_days || 0}</h2>
                  </div>
                  <i className="bi bi-check-circle fs-1 opacity-50"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <h6 className="mb-3">Attendance Rate</h6>
          <div className="progress" style={{ height: '20px' }}>
            <div
              className="progress-bar bg-success"
              role="progressbar"
              style={{ 
                width: `${calculatePercentage(stats?.present_days || 0, stats?.working_days || 1)}%` 
              }}
            >
              {calculatePercentage(stats?.present_days || 0, stats?.working_days || 1)}%
            </div>
          </div>
          <div className="d-flex justify-content-between mt-2">
            <small className="text-muted">Attendance Percentage</small>
            <small className="text-muted">
              {stats?.present_days || 0} / {stats?.working_days || 0} days
            </small>
          </div>
        </div>

        <div className="row mt-5">
          <div className="col-6">
            <div className="text-center p-3">
              <div className="display-6 fw-bold text-primary">
                {stats?.pending_leaves || 0}
              </div>
              <small className="text-muted">Pending Leaves</small>
            </div>
          </div>
          <div className="col-6">
            <div className="text-center p-3">
              <div className="display-6 fw-bold text-info">
                {new Date().getDate()}
              </div>
              <small className="text-muted">Today's Date</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
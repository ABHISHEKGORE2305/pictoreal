"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { dashboardAPI, attendanceAPI } from "@/lib/api";
import { useRouter } from "next/navigation";
import AttendanceCard from "@/components/AttendanceCard";
import UserStats from "@/components/UserStats";
import ManagerQRCode from "@/components/ManagerQRCode";

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }

    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await dashboardAPI.getUserDashboard(user._id);
      setDashboardData(response.data);
    } catch (err) {
      setError("Failed to load dashboard data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    router.push("/qr-scan");
  };

  const handleCheckOut = async () => {
    try {
      await attendanceAPI.checkOut({
        user_id: user._id,
      });
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.error || "Check-out failed");
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3 text-muted">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      <div className="row mb-4">
        <div className="col-12">
          <h1 className="h2 fw-bold">Dashboard</h1>
          <p className="text-muted">
            Welcome back, {user.full_name}. Here's your overview for today.
          </p>
        </div>
      </div>

      {error && (
        <div className="row mb-4">
          <div className="col-12">
            <div className="alert alert-danger alert-dismissible fade show">
              {error}
              <button
                type="button"
                className="btn-close"
                onClick={() => setError("")}
              ></button>
            </div>
          </div>
        </div>
      )}

      {user && (user.role === "manager" || user.role === "admin") && (
        <div className="row mb-4">
          <div className="col-12">
            <ManagerQRCode user={user} />
          </div>
        </div>
      )}

      <div className="row g-4">
        {/* Attendance Card */}
        <div className="col-xl-4 col-lg-6">
          <AttendanceCard
            todayAttendance={dashboardData?.today_attendance}
            todayStatus={dashboardData?.today_status}
            onCheckIn={handleCheckIn}
            onCheckOut={handleCheckOut}
            user={user}
          />
        </div>

        {/* User Stats */}
        <div className="col-xl-8 col-lg-6">
          <UserStats stats={dashboardData?.stats} />
        </div>

        {/* Recent Leaves */}
        <div className="col-xl-6 col-lg-6">
          <div className="card h-100 shadow-sm">
            <div className="card-header bg-light">
              <h5 className="card-title mb-0">
                <i className="bi bi-calendar-event me-2"></i>
                Recent Leave Requests
              </h5>
            </div>
            <div className="card-body">
              {dashboardData?.recent_leaves?.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>Dates</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboardData.recent_leaves.map((leave) => (
                        <tr key={leave._id}>
                          <td>
                            <span className="badge bg-info">
                              {leave.leave_type}
                            </span>
                          </td>
                          <td>
                            {new Date(leave.start_date).toLocaleDateString()} -
                            {new Date(leave.end_date).toLocaleDateString()}
                          </td>
                          <td>
                            <span
                              className={`badge ${
                                leave.status === "approved"
                                  ? "bg-success"
                                  : leave.status === "pending"
                                  ? "bg-warning"
                                  : "bg-danger"
                              }`}
                            >
                              {leave.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-muted text-center py-3">
                  No recent leave requests
                </p>
              )}
            </div>
            <div className="card-footer bg-transparent">
              <a href="/leave" className="btn btn-outline-primary btn-sm">
                View All Leaves
              </a>
            </div>
          </div>
        </div>

        {/* Recent Reports */}
        <div className="col-xl-6 col-lg-6">
          <div className="card h-100 shadow-sm">
            <div className="card-header bg-light">
              <h5 className="card-title mb-0">
                <i className="bi bi-journal-text me-2"></i>
                Recent Daily Reports
              </h5>
            </div>
            <div className="card-body">
              {dashboardData?.recent_reports?.length > 0 ? (
                <div className="list-group list-group-flush">
                  {dashboardData.recent_reports.map((report) => (
                    <div
                      key={report._id}
                      className="list-group-item border-0 px-0 py-3"
                    >
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <h6 className="mb-1">{report.date}</h6>
                          <p className="text-muted small mb-0">
                            {report.activities.slice(0, 3).join(", ")}
                            {report.activities.length > 3 && "..."}
                          </p>
                        </div>
                        <span className="badge bg-light text-dark">
                          {new Date(report.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted text-center py-3">No recent reports</p>
              )}
            </div>
            <div className="card-footer bg-transparent">
              <a href="/reports" className="btn btn-outline-primary btn-sm">
                View All Reports
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function HomePage() {
  const { user } = useAuth();
  console.log('Current User:', user);

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-10 col-lg-8">
          <div className="card border-0 shadow-lg">
            <div className="card-body p-5">
              <h1 className="display-4 fw-bold text-primary text-center mb-4">
                Attendance Management System
              </h1>
              
              <p className="lead text-center text-secondary mb-5">
                Streamline your employee attendance tracking, daily reports, and leave management
              </p>

              {!user ? (
                <div className="text-center">
                  <div className="row g-4">
                    <div className="col-md-6">
                      <div className="card h-100 border-0 shadow-sm">
                        <div className="card-body text-center">
                          <div className="mb-3">
                            <i className="bi bi-door-open text-primary" style={{ fontSize: '3rem' }}></i>
                          </div>
                          <h3 className="h4 mb-3">Login</h3>
                          <p className="text-muted mb-4">Access your account to manage attendance</p>
                          <Link href="/login" className="btn btn-primary w-100">
                            Login Now
                          </Link>
                        </div>
                      </div>
                    </div>
                    
                    <div className="col-md-6">
                      <div className="card h-100 border-0 shadow-sm">
                        <div className="card-body text-center">
                          <div className="mb-3">
                            <i className="bi bi-person-plus text-success" style={{ fontSize: '3rem' }}></i>
                          </div>
                          <h3 className="h4 mb-3">Register</h3>
                          <p className="text-muted mb-4">Create a new account to get started</p>
                          <Link href="/register" className="btn btn-success w-100">
                            Register Now
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <div className="mb-4">
                    <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '4rem' }}></i>
                  </div>
                  <h2 className="h3 mb-3">Welcome back, {user.full_name}!</h2>
                  <p className="text-muted mb-4">
                    You are logged in as <span className="badge bg-info">{user.role}</span>
                  </p>
                  <Link href="/dashboard" className="btn btn-primary btn-lg px-5">
                    Go to Dashboard
                  </Link>
                </div>
              )}

              <div className="row mt-5 pt-5 border-top">
                <div className="col-md-4 mb-4">
                  <div className="text-center">
                    <i className="bi bi-clock-history text-primary fs-1 mb-3"></i>
                    <h4 className="h5 mb-2">Attendance Tracking</h4>
                    <p className="text-muted small">Real-time check-in/check-out with location</p>
                  </div>
                </div>
                
                <div className="col-md-4 mb-4">
                  <div className="text-center">
                    <i className="bi bi-journal-check text-success fs-1 mb-3"></i>
                    <h4 className="h5 mb-2">Daily Reports</h4>
                    <p className="text-muted small">Submit and manage daily work reports</p>
                  </div>
                </div>
                
                <div className="col-md-4 mb-4">
                  <div className="text-center">
                    <i className="bi bi-calendar-week text-warning fs-1 mb-3"></i>
                    <h4 className="h5 mb-2">Leave Management</h4>
                    <p className="text-muted small">Apply and track leave requests</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
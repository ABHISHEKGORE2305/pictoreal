var express = require('express');
var router = express.Router();
var nano = require('nano');
var bcrypt = require('bcryptjs'); // For password hashing

var couchdburl = 'http://abhishek:2305@localhost:5984';
var couch = nano(couchdburl);

const users = couch.db.use('users');
const attendance = couch.db.use('attendance');
const dailyreports = couch.db.use('daily_reports');
const leaverequests = couch.db.use('leave_requests');

// Password hashing helper
const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

const comparePassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword);
};

/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', { title: 'Express' });
});

router.get('/read', (req, res)=>{
  users.list({include_docs:true}).then((body)=>{
    res.json(body.rows);
  }).catch((err)=>{
    res.status(500).json({error: err.message});
  });
})

router.get('/create', (req, res)=>{
  users.insert({name: "John Doe", email: "aditya@gmail.com"}).then((body)=>{
    res.send(body);
  })
})

// ========== AUTHENTICATION ==========

router.post('/register', async (req, res) => {
  try {
    const { username, password, role, full_name } = req.body;
    
    if (!username || !password || !full_name) {
      return res.status(400).json({ error: 'Username, password and full name required' });
    }

    // Check if username already exists
    const existingUser = await users.find({
      selector: { username }
    });

    if (existingUser.docs.length > 0) {
      return res.status(400).json({ error: 'Username already exists' });
    }

    const hashedPassword = await hashPassword(password);

    const userDoc = {
      type: 'user',
      username,
      password: hashedPassword,
      role: role || 'staff',
      full_name,
      created_at: new Date().toISOString()
    };

    const result = await users.insert(userDoc);
    
    // Remove password from response
    delete userDoc.password;
    
    res.status(201).json({ 
      message: 'User registered successfully', 
      user: { 
        id: result.id, 
        ...userDoc 
      } 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    const result = await users.find({
      selector: { 
        username,
        type: 'user' 
      }
    });

    if (result.docs.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const user = result.docs[0];
    const isValidPassword = await comparePassword(password, user.password);
    
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;
    
    res.json({ 
      message: 'Login successful', 
      user: userWithoutPassword 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========== ATTENDANCE ==========

// Check-in
router.post('/attendance/checkin', async (req, res) => {
  try {
    const { user_id, location } = req.body;
    
    if (!user_id) {
      return res.status(400).json({ error: 'User ID required' });
    }

    // Check if user exists
    try {
      await users.get(user_id);
    } catch (err) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if already checked in today
    const today = new Date().toISOString().split('T')[0];
    const existingAttendance = await attendance.find({
      selector: {
        user_id,
        date: today,
        check_out: { $exists: false }
      }
    });

    if (existingAttendance.docs.length > 0) {
      return res.status(400).json({ error: 'Already checked in today' });
    }

    const attendanceDoc = {
      type: 'attendance',
      user_id,
      check_in: new Date().toISOString(),
      location: location || null,
      date: today,
      created_at: new Date().toISOString()
    };

    const result = await attendance.insert(attendanceDoc);
    
    res.status(201).json({ 
      message: 'Checked in successfully', 
      attendance: {
        id: result.id,
        ...attendanceDoc
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Check-out
router.post('/attendance/checkout', async (req, res) => {
  try {
    const { user_id } = req.body;
    
    if (!user_id) {
      return res.status(400).json({ error: 'User ID required' });
    }

    // Find today's check-in
    const today = new Date().toISOString().split('T')[0];
    const existingAttendance = await attendance.find({
      selector: {
        user_id,
        date: today,
        check_out: { $exists: false }
      }
    });

    if (existingAttendance.docs.length === 0) {
      return res.status(400).json({ error: 'No active check-in found' });
    }

    const attendanceDoc = existingAttendance.docs[0];
    attendanceDoc.check_out = new Date().toISOString();
    attendanceDoc.updated_at = new Date().toISOString();

    const result = await attendance.insert(attendanceDoc);
    
    res.json({ 
      message: 'Checked out successfully', 
      attendance: {
        id: result.id,
        ...attendanceDoc
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Fixed GET /attendance/user/:user_id route
router.get('/attendance/user/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;
    const { limit = 30, offset = 0 } = req.query;

    // Use the indexed query
    const attendanceHistory = await attendance.find({
      selector: {
        user_id: user_id,
        type: 'attendance'
      },
      // Use indexed fields for sorting
      sort: [{ 'check_in': 'desc' }],
      limit: parseInt(limit),
      skip: parseInt(offset),
      // Specify which index to use
      use_index: 'attendance-user-checkin-index'
    });

    res.json({
      total: attendanceHistory.docs.length,
      attendance: attendanceHistory.docs
    });
  } catch (err) {
    // If index doesn't exist yet, create it on the fly
    if (err.message.includes('No index exists')) {
      try {
        // Create the index
        await attendance.createIndex({
          index: {
            fields: ['user_id', 'check_in', 'type']
          },
          name: 'attendance-user-checkin-index',
          ddoc: 'attendance-user-checkin-index'
        });
        
        // Retry the query
        const attendanceHistory = await attendance.find({
          selector: {
            user_id: user_id,
            type: 'attendance'
          },
          sort: [{ 'check_in': 'desc' }],
          limit: parseInt(limit),
          skip: parseInt(offset)
        });

        res.json({
          total: attendanceHistory.docs.length,
          attendance: attendanceHistory.docs,
          message: 'Index created automatically'
        });
      } catch (createErr) {
        res.status(500).json({ error: createErr.message });
      }
    } else {
      res.status(500).json({ error: err.message });
    }
  }
});

// Get today's attendance for all users
router.get('/attendance/today', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    const todayAttendance = await attendance.find({
      selector: {
        date: today,
        type: 'attendance'
      }
    });

    // Get user details for each attendance
    const attendanceWithUsers = await Promise.all(
      todayAttendance.docs.map(async (record) => {
        try {
          const user = await users.get(record.user_id);
          return {
            ...record,
            user_name: user.full_name || user.username
          };
        } catch (err) {
          return record;
        }
      })
    );

    res.json({
      date: today,
      total: attendanceWithUsers.length,
      present: attendanceWithUsers.filter(a => !a.check_out).length,
      attendance: attendanceWithUsers
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========== DAILY REPORTS ==========

// Submit daily report
router.post('/reports', async (req, res) => {
  try {
    const { user_id, activities, challenges, achievements, materials_used, next_day_plan } = req.body;
    
    if (!user_id || !activities) {
      return res.status(400).json({ error: 'User ID and activities are required' });
    }

    // Check if user exists
    try {
      await users.get(user_id);
    } catch (err) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if report already exists for today
    const today = new Date().toISOString().split('T')[0];
    const existingReport = await dailyreports.find({
      selector: {
        user_id,
        date: today,
        type: 'daily_report'
      }
    });

    if (existingReport.docs.length > 0) {
      return res.status(400).json({ error: 'Report already submitted for today' });
    }

    const reportDoc = {
      type: 'daily_report',
      user_id,
      date: today,
      activities: Array.isArray(activities) ? activities : [activities],
      challenges: challenges || '',
      achievements: achievements || '',
      materials_used: materials_used || '',
      next_day_plan: next_day_plan || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const result = await dailyreports.insert(reportDoc);
    
    res.status(201).json({ 
      message: 'Daily report submitted successfully', 
      report: {
        id: result.id,
        ...reportDoc
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user's reports
router.get('/reports/user/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;
    const { start_date, end_date, limit = 30, offset = 0 } = req.query;

    let selector = {
      user_id,
      type: 'daily_report'
    };

    // Add date range if provided
    if (start_date || end_date) {
      selector.date = {};
      if (start_date) selector.date.$gte = start_date;
      if (end_date) selector.date.$lte = end_date;
    }

    const reports = await dailyreports.find({
      selector,
      sort: [{ 'date': 'desc' }],
      limit: parseInt(limit),
      skip: parseInt(offset)
    });

    res.json({
      total: reports.docs.length,
      reports: reports.docs
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get today's reports
router.get('/reports/today', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    const todayReports = await dailyreports.find({
      selector: {
        date: today,
        type: 'daily_report'
      },
      sort: [{ 'created_at': 'desc' }]
    });

    // Get user details for each report
    const reportsWithUsers = await Promise.all(
      todayReports.docs.map(async (report) => {
        try {
          const user = await users.get(report.user_id);
          return {
            ...report,
            user_name: user.full_name || user.username
          };
        } catch (err) {
          return report;
        }
      })
    );

    res.json({
      date: today,
      total: reportsWithUsers.length,
      reports: reportsWithUsers
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update report
router.put('/reports/:report_id', async (req, res) => {
  try {
    const { report_id } = req.params;
    const { activities, challenges, achievements, materials_used, next_day_plan } = req.body;

    // Get existing report
    let report;
    try {
      report = await dailyreports.get(report_id);
    } catch (err) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Update report
    report.activities = activities || report.activities;
    report.challenges = challenges !== undefined ? challenges : report.challenges;
    report.achievements = achievements !== undefined ? achievements : report.achievements;
    report.materials_used = materials_used !== undefined ? materials_used : report.materials_used;
    report.next_day_plan = next_day_plan !== undefined ? next_day_plan : report.next_day_plan;
    report.updated_at = new Date().toISOString();

    const result = await dailyreports.insert(report);
    
    res.json({ 
      message: 'Report updated successfully', 
      report: {
        id: result.id,
        ...report
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========== LEAVE REQUESTS ==========

// Apply for leave
router.post('/leave', async (req, res) => {
  try {
    const { user_id, start_date, end_date, reason, leave_type } = req.body;
    
    if (!user_id || !start_date || !end_date) {
      return res.status(400).json({ error: 'User ID, start date and end date are required' });
    }

    // Check if user exists
    try {
      await users.get(user_id);
    } catch (err) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Validate dates
    const start = new Date(start_date);
    const end = new Date(end_date);
    
    if (start > end) {
      return res.status(400).json({ error: 'Start date must be before end date' });
    }

    // Check for overlapping leave requests
    const overlappingLeaves = await leaverequests.find({
      selector: {
        user_id,
        $or: [
          {
            start_date: { $lte: end_date },
            end_date: { $gte: start_date }
          }
        ],
        status: { $in: ['pending', 'approved'] }
      }
    });

    if (overlappingLeaves.docs.length > 0) {
      return res.status(400).json({ error: 'Overlapping leave request exists' });
    }

    const leaveDoc = {
      type: 'leave_request',
      user_id,
      start_date,
      end_date,
      reason: reason || '',
      leave_type: leave_type || 'casual',
      status: 'pending',
      applied_date: new Date().toISOString().split('T')[0],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const result = await leaverequests.insert(leaveDoc);
    
    res.status(201).json({ 
      message: 'Leave request submitted successfully', 
      leave_request: {
        id: result.id,
        ...leaveDoc
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user's leave requests
router.get('/leave/user/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;
    const { status, year, limit = 30, offset = 0 } = req.query;

    let selector = {
      user_id,
      type: 'leave_request'
    };

    // Filter by status if provided
    if (status) {
      selector.status = status;
    }

    // Filter by year if provided
    if (year) {
      selector.start_date = { $gte: `${year}-01-01`, $lte: `${year}-12-31` };
    }

    const leaveRequests = await leaverequests.find({
      selector,
      sort: [{ 'applied_date': 'desc' }],
      limit: parseInt(limit),
      skip: parseInt(offset)
    });

    res.json({
      total: leaveRequests.docs.length,
      leave_requests: leaveRequests.docs
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all leave requests (for admin)
router.get('/leave', async (req, res) => {
  try {
    const { status, start_date, end_date, limit = 50, offset = 0 } = req.query;

    let selector = {
      type: 'leave_request'
    };

    // Apply filters
    if (status) selector.status = status;
    if (start_date || end_date) {
      selector.applied_date = {};
      if (start_date) selector.applied_date.$gte = start_date;
      if (end_date) selector.applied_date.$lte = end_date;
    }

    const leaveRequests = await leaverequests.find({
      selector,
      sort: [{ 'applied_date': 'desc' }],
      limit: parseInt(limit),
      skip: parseInt(offset)
    });

    // Get user details for each leave request
    const leavesWithUsers = await Promise.all(
      leaveRequests.docs.map(async (leave) => {
        try {
          const user = await users.get(leave.user_id);
          return {
            ...leave,
            user_name: user.full_name || user.username,
            user_role: user.role
          };
        } catch (err) {
          return leave;
        }
      })
    );

    res.json({
      total: leavesWithUsers.length,
      leave_requests: leavesWithUsers
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update leave request status (approve/reject)
router.put('/leave/:leave_id', async (req, res) => {
  try {
    const { leave_id } = req.params;
    const { status, admin_remarks } = req.body;
    
    if (!status || !['approved', 'rejected', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Valid status required (approved/rejected/cancelled)' });
    }

    // Get existing leave request
    let leaveRequest;
    try {
      leaveRequest = await leaverequests.get(leave_id);
    } catch (err) {
      return res.status(404).json({ error: 'Leave request not found' });
    }

    // Update leave request
    leaveRequest.status = status;
    if (admin_remarks) leaveRequest.admin_remarks = admin_remarks;
    leaveRequest.updated_at = new Date().toISOString();
    leaveRequest.processed_date = new Date().toISOString().split('T')[0];

    const result = await leaverequests.insert(leaveRequest);
    
    res.json({ 
      message: `Leave request ${status} successfully`, 
      leave_request: {
        id: result.id,
        ...leaveRequest
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Cancel leave request (by user)
router.put('/leave/:leave_id/cancel', async (req, res) => {
  try {
    const { leave_id } = req.params;
    const { user_id } = req.body;

    if (!user_id) {
      return res.status(400).json({ error: 'User ID required' });
    }

    // Get existing leave request
    let leaveRequest;
    try {
      leaveRequest = await leaverequests.get(leave_id);
    } catch (err) {
      return res.status(404).json({ error: 'Leave request not found' });
    }

    // Check if user owns this leave request
    if (leaveRequest.user_id !== user_id) {
      return res.status(403).json({ error: 'Not authorized to cancel this leave request' });
    }

    // Check if leave can be cancelled
    if (leaveRequest.status !== 'pending') {
      return res.status(400).json({ error: `Cannot cancel leave with status: ${leaveRequest.status}` });
    }

    // Update leave request
    leaveRequest.status = 'cancelled';
    leaveRequest.updated_at = new Date().toISOString();

    const result = await leaverequests.insert(leaveRequest);
    
    res.json({ 
      message: 'Leave request cancelled successfully', 
      leave_request: {
        id: result.id,
        ...leaveRequest
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========== DASHBOARD & STATISTICS ==========

// Get user dashboard
router.get('/dashboard/user/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;
    
    // Get user details
    const user = await users.get(user_id);
    
    // Get today's attendance
    const today = new Date().toISOString().split('T')[0];
    const todayAttendance = await attendance.find({
      selector: {
        user_id,
        date: today
      }
    });

    // Get pending leave requests
    const pendingLeaves = await leaverequests.find({
      selector: {
        user_id,
        status: 'pending'
      },
      limit: 5,
      sort: [{ 'applied_date': 'desc' }]
    });

    // Get recent reports
    const recentReports = await dailyreports.find({
      selector: {
        user_id,
        type: 'daily_report'
      },
      limit: 5,
      sort: [{ 'date': 'desc' }]
    });

    // Get attendance stats for current month
    const currentMonth = new Date().toISOString().substring(0, 7);
    const monthAttendance = await attendance.find({
      selector: {
        user_id,
        date: { $gte: `${currentMonth}-01`, $lte: `${currentMonth}-31` }
      }
    });

    const dashboardData = {
      user: {
        id: user._id,
        username: user.username,
        full_name: user.full_name,
        role: user.role
      },
      today_status: todayAttendance.docs.length > 0 ? 
        (todayAttendance.docs[0].check_out ? 'checked_out' : 'checked_in') : 'absent',
      today_attendance: todayAttendance.docs[0] || null,
      pending_leaves: pendingLeaves.docs.length,
      recent_leaves: pendingLeaves.docs,
      recent_reports: recentReports.docs,
      stats: {
        working_days: monthAttendance.docs.length,
        present_days: monthAttendance.docs.filter(a => a.check_in).length
      }
    };

    res.json(dashboardData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get admin dashboard
router.get('/dashboard/admin', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    // Get total users
    const allUsers = await users.find({
      selector: { type: 'user' }
    });

    // Get today's attendance
    const todayAttendance = await attendance.find({
      selector: { date: today }
    });

    // Get pending leave requests
    const pendingLeaves = await leaverequests.find({
      selector: { status: 'pending' }
    });

    // Get today's reports
    const todayReports = await dailyreports.find({
      selector: { date: today }
    });

    const dashboardData = {
      stats: {
        total_users: allUsers.docs.length,
        present_today: todayAttendance.docs.filter(a => !a.check_out).length,
        absent_today: allUsers.docs.length - todayAttendance.docs.filter(a => !a.check_out).length,
        pending_leaves: pendingLeaves.docs.length,
        reports_today: todayReports.docs.length
      },
      recent_activities: {
        attendance: todayAttendance.docs.slice(0, 10),
        leaves: pendingLeaves.docs.slice(0, 5),
        reports: todayReports.docs.slice(0, 5)
      }
    };

    res.json(dashboardData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========== SYNC ENDPOINT FOR POUCHDB ==========

router.get('/sync-info', (req, res) => {
  res.json({
    couchdb_url: couchdburl,
    databases: {
      users: `${couchdburl}/users`,
      attendance: `${couchdburl}/attendance`,
      daily_reports: `${couchdburl}/daily_reports`,
      leave_requests: `${couchdburl}/leave_requests`
    }
  });
});


module.exports = router;
/**
 * CouchDB Index Initialization
 * Creates necessary indexes for optimal query performance
 */

const nano = require('nano');

const couchdburl = 'http://abhishek1:abhishek@localhost:5984';
const couch = nano(couchdburl);

const usersDb = couch.db.use('users');
const attendanceDb = couch.db.use('attendance');
const dailyReportsDb = couch.db.use('daily_reports');
const leaveRequestsDb = couch.db.use('leave_requests');

/**
 * Create indexes for users database
 */
async function createUsersIndexes() {
  console.log('Creating indexes for users database...');
  
  try {
    // Index for username lookup (used in login/register)
    await usersDb.createIndex({
      index: {
        fields: ['username', 'type']
      },
      name: 'users-username-index',
      ddoc: 'users-username'
    });
    console.log('✓ Created index: users-username-index');
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log('✓ Index already exists: users-username-index');
    } else {
      console.error('✗ Error creating users-username-index:', err.message);
    }
  }

  try {
    // Index for role lookup (used in filtering by role)
    await usersDb.createIndex({
      index: {
        fields: ['type', 'role']
      },
      name: 'users-type-role-index',
      ddoc: 'users-type-role'
    });
    console.log('✓ Created index: users-type-role-index');
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log('✓ Index already exists: users-type-role-index');
    } else {
      console.error('✗ Error creating users-type-role-index:', err.message);
    }
  }

  try {
    // Index for type lookup
    await usersDb.createIndex({
      index: {
        fields: ['type']
      },
      name: 'users-type-index',
      ddoc: 'users-type'
    });
    console.log('✓ Created index: users-type-index');
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log('✓ Index already exists: users-type-index');
    } else {
      console.error('✗ Error creating users-type-index:', err.message);
    }
  }
}

/**
 * Create indexes for attendance database
 */
async function createAttendanceIndexes() {
  console.log('Creating indexes for attendance database...');

  try {
    // Index for user_id and date lookup (used in daily check-in verification)
    await attendanceDb.createIndex({
      index: {
        fields: ['user_id', 'date']
      },
      name: 'attendance-user-date-index',
      ddoc: 'attendance-user-date'
    });
    console.log('✓ Created index: attendance-user-date-index');
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log('✓ Index already exists: attendance-user-date-index');
    } else {
      console.error('✗ Error creating attendance-user-date-index:', err.message);
    }
  }

  try {
    // Index for user attendance history (used in /attendance/user/:user_id)
    await attendanceDb.createIndex({
      index: {
        fields: ['user_id', 'check_in', 'type']
      },
      name: 'attendance-user-checkin-index',
      ddoc: 'attendance-user-checkin'
    });
    console.log('✓ Created index: attendance-user-checkin-index');
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log('✓ Index already exists: attendance-user-checkin-index');
    } else {
      console.error('✗ Error creating attendance-user-checkin-index:', err.message);
    }
  }

  try {
    // Index for today's attendance (used in /attendance/today)
    await attendanceDb.createIndex({
      index: {
        fields: ['date', 'type']
      },
      name: 'attendance-date-index',
      ddoc: 'attendance-date'
    });
    console.log('✓ Created index: attendance-date-index');
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log('✓ Index already exists: attendance-date-index');
    } else {
      console.error('✗ Error creating attendance-date-index:', err.message);
    }
  }

  try {
    // Index for checking active check-ins
    await attendanceDb.createIndex({
      index: {
        fields: ['user_id', 'date', 'check_out']
      },
      name: 'attendance-active-checkin-index',
      ddoc: 'attendance-active-checkin'
    });
    console.log('✓ Created index: attendance-active-checkin-index');
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log('✓ Index already exists: attendance-active-checkin-index');
    } else {
      console.error('✗ Error creating attendance-active-checkin-index:', err.message);
    }
  }
}

/**
 * Create indexes for daily reports database
 */
async function createDailyReportsIndexes() {
  console.log('Creating indexes for daily_reports database...');

  try {
    // Index for user's reports on specific date (used in /reports endpoint)
    await dailyReportsDb.createIndex({
      index: {
        fields: ['user_id', 'date', 'type']
      },
      name: 'reports-user-date-index',
      ddoc: 'reports-user-date'
    });
    console.log('✓ Created index: reports-user-date-index');
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log('✓ Index already exists: reports-user-date-index');
    } else {
      console.error('✗ Error creating reports-user-date-index:', err.message);
    }
  }

  try {
    // Index for user's report history sorted by date
    await dailyReportsDb.createIndex({
      index: {
        fields: ['user_id', 'date']
      },
      name: 'reports-user-date-sort-index',
      ddoc: 'reports-user-date-sort'
    });
    console.log('✓ Created index: reports-user-date-sort-index');
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log('✓ Index already exists: reports-user-date-sort-index');
    } else {
      console.error('✗ Error creating reports-user-date-sort-index:', err.message);
    }
  }

  try {
    // Index for today's reports (used in /reports/today)
    await dailyReportsDb.createIndex({
      index: {
        fields: ['date', 'type']
      },
      name: 'reports-date-index',
      ddoc: 'reports-date'
    });
    console.log('✓ Created index: reports-date-index');
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log('✓ Index already exists: reports-date-index');
    } else {
      console.error('✗ Error creating reports-date-index:', err.message);
    }
  }

  try {
    // Index for sorting by created_at
    await dailyReportsDb.createIndex({
      index: {
        fields: ['date', 'created_at']
      },
      name: 'reports-date-created-index',
      ddoc: 'reports-date-created'
    });
    console.log('✓ Created index: reports-date-created-index');
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log('✓ Index already exists: reports-date-created-index');
    } else {
      console.error('✗ Error creating reports-date-created-index:', err.message);
    }
  }

  try {
    // Index for user's reports sorted by date descending (used in dashboard)
    await dailyReportsDb.createIndex({
      index: {
        fields: ['user_id', 'type', 'date']
      },
      name: 'reports-user-type-date-index',
      ddoc: 'reports-user-type-date'
    });
    console.log('✓ Created index: reports-user-type-date-index');
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log('✓ Index already exists: reports-user-type-date-index');
    } else {
      console.error('✗ Error creating reports-user-type-date-index:', err.message);
    }
  }
}

/**
 * Create indexes for leave requests database
 */
async function createLeaveRequestsIndexes() {
  console.log('Creating indexes for leave_requests database...');

  try {
    // Index for user's leave requests
    await leaveRequestsDb.createIndex({
      index: {
        fields: ['user_id', 'type']
      },
      name: 'leave-user-index',
      ddoc: 'leave-user'
    });
    console.log('✓ Created index: leave-user-index');
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log('✓ Index already exists: leave-user-index');
    } else {
      console.error('✗ Error creating leave-user-index:', err.message);
    }
  }

  try {
    // Index for user's leave requests filtered by status
    await leaveRequestsDb.createIndex({
      index: {
        fields: ['user_id', 'status', 'type']
      },
      name: 'leave-user-status-index',
      ddoc: 'leave-user-status'
    });
    console.log('✓ Created index: leave-user-status-index');
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log('✓ Index already exists: leave-user-status-index');
    } else {
      console.error('✗ Error creating leave-user-status-index:', err.message);
    }
  }

  try {
    // Index for date range queries on user's leave requests
    await leaveRequestsDb.createIndex({
      index: {
        fields: ['user_id', 'start_date', 'end_date']
      },
      name: 'leave-user-daterange-index',
      ddoc: 'leave-user-daterange'
    });
    console.log('✓ Created index: leave-user-daterange-index');
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log('✓ Index already exists: leave-user-daterange-index');
    } else {
      console.error('✗ Error creating leave-user-daterange-index:', err.message);
    }
  }

  try {
    // Index for overlapping leave check
    await leaveRequestsDb.createIndex({
      index: {
        fields: ['user_id', 'status', 'start_date']
      },
      name: 'leave-overlap-check-index',
      ddoc: 'leave-overlap-check'
    });
    console.log('✓ Created index: leave-overlap-check-index');
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log('✓ Index already exists: leave-overlap-check-index');
    } else {
      console.error('✗ Error creating leave-overlap-check-index:', err.message);
    }
  }

  try {
    // Index for all leave requests filtered by status (used in /leave endpoint)
    await leaveRequestsDb.createIndex({
      index: {
        fields: ['type', 'status', 'applied_date']
      },
      name: 'leave-status-date-index',
      ddoc: 'leave-status-date'
    });
    console.log('✓ Created index: leave-status-date-index');
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log('✓ Index already exists: leave-status-date-index');
    } else {
      console.error('✗ Error creating leave-status-date-index:', err.message);
    }
  }

  try {
    // Index for sorting all leave requests by applied date
    await leaveRequestsDb.createIndex({
      index: {
        fields: ['type', 'applied_date']
      },
      name: 'leave-applied-date-index',
      ddoc: 'leave-applied-date'
    });
    console.log('✓ Created index: leave-applied-date-index');
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log('✓ Index already exists: leave-applied-date-index');
    } else {
      console.error('✗ Error creating leave-applied-date-index:', err.message);
    }
  }

  try {
    // Index for user's pending leave requests sorted by applied date (used in dashboard)
    await leaveRequestsDb.createIndex({
      index: {
        fields: ['user_id', 'status', 'applied_date']
      },
      name: 'leave-user-pending-date-index',
      ddoc: 'leave-user-pending-date'
    });
    console.log('✓ Created index: leave-user-pending-date-index');
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log('✓ Index already exists: leave-user-pending-date-index');
    } else {
      console.error('✗ Error creating leave-user-pending-date-index:', err.message);
    }
  }
}

/**
 * Initialize all indexes
 */
async function initializeIndexes() {
  console.log('================================');
  console.log('CouchDB Index Initialization');
  console.log('================================\n');

  try {
    await createUsersIndexes();
    console.log('');
    
    await createAttendanceIndexes();
    console.log('');
    
    await createDailyReportsIndexes();
    console.log('');
    
    await createLeaveRequestsIndexes();
    console.log('');
    
    console.log('================================');
    console.log('✓ All indexes created successfully!');
    console.log('================================');
    process.exit(0);
  } catch (err) {
    console.error('✗ Error initializing indexes:', err.message);
    process.exit(1);
  }
}

// Run if executed directly
if (require.main === module) {
  initializeIndexes();
}

module.exports = { initializeIndexes };

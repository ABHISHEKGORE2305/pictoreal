#!/usr/bin/env node

/**
 * CouchDB Setup Script
 * Initializes the database and creates indexes on startup
 */

const { initializeIndexes } = require('../db/indexes');

async function setup() {
  console.log('Initializing CouchDB indexes...\n');
  
  try {
    await initializeIndexes();
    console.log('\n✓ Database setup complete!\n');
  } catch (err) {
    console.error('✗ Setup failed:', err.message);
    process.exit(1);
  }
}

// Run setup
setup();

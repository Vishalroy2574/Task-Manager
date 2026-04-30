#!/usr/bin/env node

const path = require('path');
const fs = require('fs');

// Check if running from server directory
const isServer = process.cwd().includes('server');
const command = process.argv[2];

if (command === 'build' && isServer) {
  console.log('Building server...');
  // Server doesn't need build, just node index.js
  process.exit(0);
} else if (command === 'build' && !isServer) {
  console.log('Building client...');
  // Client build handled by react-scripts
  process.exit(0);
} else {
  process.exit(1);
}

const crypto = require('crypto');

// Generate secure random secrets
const accessSecret = crypto.randomBytes(64).toString('hex');
const refreshSecret = crypto.randomBytes(64).toString('hex');

console.log('=== SECURE JWT SECRETS ===\n');
console.log('Copy these to your .env file:\n');
console.log(`JWT_ACCESS_SECRET=${accessSecret}`);
console.log(`JWT_REFRESH_SECRET=${refreshSecret}`);
console.log('\n========================');

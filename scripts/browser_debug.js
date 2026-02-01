// Run this script in browser console (F12 -> Console) to clear and test

console.log('=== GPGC Token Debug & Fix Script ===\n');

// Step 1: Show current stored values
console.log('Current localStorage contents:');
console.log('  token:', localStorage.getItem('token')?.substring(0, 50) + '...' || 'NOT SET');
console.log('  refreshToken:', localStorage.getItem('refreshToken')?.substring(0, 30) + '...' || 'NOT SET');
console.log('  user:', localStorage.getItem('user')?.substring(0, 50) + '...' || 'NOT SET');

// Step 2: Clear localStorage
console.log('\nClearing localStorage...');
localStorage.clear();
console.log('Done! localStorage cleared.');

// Step 3: Reload the page
console.log('\nReloading page in 2 seconds...');
setTimeout(() => {
    window.location.reload();
}, 2000);

console.log('\nAfter page reloads:');
console.log('1. Login with: admin@gpgc.edu.pk / admin123');
console.log('2. Go to Semester Management');
console.log('3. Try Add Semester');
console.log('4. Check console for "handleSubmit called" message');

import bcrypt from 'bcryptjs';
import db from './config/db.js';

const NEW_PASSWORD = 'admin123';

async function resetAdminPassword() {
  console.log('🔧 Resetting admin password...');

  try {
    const hashed = await bcrypt.hash(NEW_PASSWORD, 10);
    console.log(`✅ Generated new bcrypt hash for "${NEW_PASSWORD}"`);
    console.log(`   Hash: ${hashed}`);

    // Check if admin exists
    db.query('SELECT * FROM admin WHERE username = ?', ['admin'], (err, results) => {
      if (err) {
        console.error('❌ DB Query Error:', err.message);
        process.exit(1);
      }

      if (results.length === 0) {
        // Insert fresh admin record
        db.query(
          'INSERT INTO admin (username, password) VALUES (?, ?)',
          ['admin', hashed],
          (err2) => {
            if (err2) {
              console.error('❌ Insert Error:', err2.message);
              process.exit(1);
            }
            console.log('✅ Admin account created successfully!');
            console.log('   Username: admin');
            console.log('   Password: admin123');
            setTimeout(() => process.exit(0), 500);
          }
        );
      } else {
        // Update existing admin password
        db.query(
          'UPDATE admin SET password = ? WHERE username = ?',
          [hashed, 'admin'],
          (err2) => {
            if (err2) {
              console.error('❌ Update Error:', err2.message);
              process.exit(1);
            }
            console.log('✅ Admin password reset successfully!');
            console.log('   Username: admin');
            console.log('   Password: admin123');
            setTimeout(() => process.exit(0), 500);
          }
        );
      }
    });
  } catch (e) {
    console.error('❌ Error:', e.message);
    process.exit(1);
  }
}

resetAdminPassword();

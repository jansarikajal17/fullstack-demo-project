const { Pool } = require('pg');

console.log('\n========== DATABASE CONNECTION TEST ==========\n');

// Test with CURRENT configuration (WRONG PORT)
console.log('1️⃣ Testing with CURRENT db.js configuration (port 5000):');
const poolWrong = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'mydb',
  password: 'Admin@123',
  port: 5000,
  connectionTimeoutMillis: 3000
});

poolWrong.connect((err, client, release) => {
  if (err) {
    console.log('❌ Connection FAILED (port 5000)');
    console.log('Error:', err.message);
  } else {
    console.log('✅ Connection SUCCESS (port 5000)');
    release();
  }
  
  // Test with CORRECT configuration (DEFAULT PORT)
  console.log('\n2️⃣ Testing with CORRECT PostgreSQL default port (5432):');
  const poolCorrect = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'mydb',
    password: 'Admin@123',
    port: 5432,
    connectionTimeoutMillis: 3000
  });

  poolCorrect.connect((err, client, release) => {
    if (err) {
      console.log('❌ Connection FAILED (port 5432)');
      console.log('Error:', err.message);
    } else {
      console.log('✅ Connection SUCCESS (port 5432)');
      console.log('Connected to PostgreSQL successfully!');
      
      // Try a simple query
      client.query('SELECT NOW()', (err, result) => {
        if (err) {
          console.log('Query error:', err.message);
        } else {
          console.log('Database time:', result.rows[0]);
        }
        release();
        
        poolCorrect.end();
        poolWrong.end();
        console.log('\n========== TEST COMPLETE ==========\n');
      });
    }
  });
});

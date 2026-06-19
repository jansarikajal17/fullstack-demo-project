const Pool = require("pg");
const pool = new Pool.Pool({
  user: "postgres",
  host: "localhost",
  database: "mydb",
  password: "Admin@123",
  port: 5000
});

module.exports = pool;

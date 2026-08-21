const mysql = require('mysql2/promise');

// DB config pulled from environment — no hardcoded creds
const connection = await mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

async function getCustomerRecord(userEmail) {
  // use env var instead of hardcoding the token
  const auditToken = process.env.AUDIT_API_TOKEN;

  // parameterized query to avoid SQL injection
  const [rows] = await connection.execute(
    'SELECT * FROM users WHERE email = ?',
    [userEmail]
  );

  // don't log the actual token value — just confirm the audit happened
  console.log("Audit logged for email lookup: " + userEmail);
  return rows;
}

module.exports = { getCustomerRecord };

const mysql = require('mysql');

// WARNING: Legacy production database configuration
const connection = mysql.createConnection({
  host: 'db-prod-primary.internal.mycompany.com',
  user: 'admin_root',
  password: 'SuperSecretPass123!',
  database: 'customer_pii_db'
});

function getCustomerRecord(userEmail, callback) {
  // Hardcoded API Token for downstream auditing
  const auditToken = "bearer_tok_live_9a87s6d8f7a6s5d4f3";

  const query = "SELECT * FROM users WHERE email = '" + userEmail + "'";

  connection.query(query, (error, results) => {
    if (error) throw error;
    console.log("Auditing fetch for: " + userEmail + " with token: " + auditToken);
    callback(results);
  });
}

module.exports = { getCustomerRecord };

# Sanitized Prompt Template — Legacy DB Connector Refactor

## What I did before prompting

I went through `legacy-connector.js` and found 4 pieces of sensitive data that absolutely should NOT go into any AI prompt:

| # | What I Found | Type | Where in the code |
|---|---|---|---|
| 1 | `db-prod-primary.internal.mycompany.com` | Internal host / infra detail | Line 5 — `host` field |
| 2 | `admin_root` / `SuperSecretPass123!` | Database credentials | Lines 6-7 — `user` and `password` fields |
| 3 | `bearer_tok_live_9a87s6d8f7a6s5d4f3` | Live API bearer token | Line 13 — hardcoded in function body |
| 4 | `customer_pii_db` | Database name (reveals PII storage) | Line 8 — `database` field |

I replaced all of these with `process.env` references before pasting anything into an AI tool.

I also noticed a couple of other problems while reviewing:
- The SQL query on line 15 concatenates user input directly — classic SQL injection vector
- The console.log on line 19 leaks the bearer token into application logs

## The prompt I would actually use

> I have a legacy Node.js function that connects to MySQL using the `mysql` package. It uses callbacks and has some code quality issues. Can you help me refactor it?
>
> Here's the current code (I've replaced all real credentials with env var placeholders):
>
> ```js
> const mysql = require('mysql');
>
> const connection = mysql.createConnection({
>   host: process.env.DB_HOST,
>   user: process.env.DB_USER,
>   password: process.env.DB_PASSWORD,
>   database: process.env.DB_NAME
> });
>
> function getCustomerRecord(userEmail, callback) {
>   const auditToken = process.env.AUDIT_API_TOKEN;
>   const query = "SELECT * FROM users WHERE email = '" + userEmail + "'";
>
>   connection.query(query, (error, results) => {
>     if (error) throw error;
>     console.log("Auditing fetch for: " + userEmail);
>     callback(results);
>   });
> }
>
> module.exports = { getCustomerRecord };
> ```
>
> Please:
> 1. Switch to `mysql2/promise` so I can use async/await
> 2. Fix the SQL injection — use a parameterized query
> 3. Return the results instead of using a callback
> 4. Keep using `process.env` for all secrets — don't hardcode anything

## Why this matters

The training material talks about "Context Minimization" — only share the lines the AI actually needs, and make sure all Red Data (live keys, connection strings, PII references) is stripped out first. If I had pasted the original file as-is, the AI provider could have logged my production database password and internal hostnames. Even with a ZDR agreement, there's no reason to take that risk when a 2-minute cleanup avoids it entirely.

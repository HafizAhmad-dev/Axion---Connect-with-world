import pool from "../db.conn";

//registration module

export async function createUser(
  username: string,
  displayName: string = username,
  email: string,
  password: string,
): Promise<{
  id: string;
  username: string;
  displayName: string;
  email: string;
  createdAt: string;
}> {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Create user
    const userQuery = `
      INSERT INTO users (username, displayName, email, password)
      VALUES ($1, $2, $3, $4)
      RETURNING id, username, displayName, email, createdAt;
    `;

    const userResult = await client.query(userQuery, [
      username,
      displayName,
      email,
      password,
    ]);

    const newUser = userResult.rows[0];

    // 2. Create initial username claim
    const claimQuery = `
      INSERT INTO username_claims (
        username,
        user_id,
        claim_type,
        expires_at
      )
      VALUES ($1, $2, $3, NULL);
    `;

    await client.query(claimQuery, [
      username,
      newUser.id,
      "current",
    ]);

    // 3. Commit both operations
    await client.query("COMMIT");

    return newUser;
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Error creating user:", error);
    throw error;
  } finally {
    client.release();
  }
}


// =========================   SIGN MODULE =========================
export async function SigninModule(identifier: string): Promise<{
  id: string;
  username: string;
  displayname: string;
  email: string;
  password: string;
  session_version: number;
}> {
  const query = `SELECT username, displayName, email, id, password, session_version FROM users WHERE email = $1 OR username = $1 `;
  const value = [identifier];

  try {
    const result = await pool.query(query, value);
    return result.rows[0];
  } catch (error) {
    console.log(error);
    throw error;
  }
}

// verify user module
export async function verifyUserMODULE(id: string): Promise<{
  id: string;
  username: string;
  displayname: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  sessionVersion: number;
} | null> {
  const query = `
SELECT
    id,
    username,
    displayname,
    email,
    "createdat" AS "createdAt",
    "updatedat" AS "updatedAt",
    session_version AS "sessionVersion"
FROM users
WHERE id = $1;
`;
  const value = [id];

  try {
    const result = await pool.query(query, value);
  
    if (result.rows.length === 0) {
      return null; // ← Add this! User not found in database
    }

    return result.rows[0];
  } catch (error) {
    console.log(error);
    throw error;
  }
}

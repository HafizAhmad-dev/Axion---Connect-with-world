"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createUser = createUser;
exports.SigninModule = SigninModule;
exports.verifyUserMODULE = verifyUserMODULE;
const db_conn_1 = __importDefault(require("../db.conn"));
//registration module
async function createUser(username, displayName = username, email, password) {
    const client = await db_conn_1.default.connect();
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
    }
    catch (error) {
        await client.query("ROLLBACK");
        console.error("Error creating user:", error);
        throw error;
    }
    finally {
        client.release();
    }
}
// =========================   SIGN MODULE =========================
async function SigninModule(identifier) {
    const query = `SELECT username, displayName, email, id, password, session_version FROM users WHERE email = $1 OR username = $1 `;
    const value = [identifier];
    try {
        const result = await db_conn_1.default.query(query, value);
        return result.rows[0];
    }
    catch (error) {
        console.log(error);
        throw error;
    }
}
// verify user module
async function verifyUserMODULE(id) {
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
        const result = await db_conn_1.default.query(query, value);
        if (result.rows.length === 0) {
            return null; // ← Add this! User not found in database
        }
        return result.rows[0];
    }
    catch (error) {
        console.log(error);
        throw error;
    }
}

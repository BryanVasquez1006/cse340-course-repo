import db from './db.js'
import bcrypt from 'bcrypt'

const createNewUser = async (name, email, password_hash) => {
    const default_role = 'user';
    // insert new user with default role
    const query = `
        INSERT INTO users (name, email, password_hash, role_id)
        VALUES ($1, $2, $3, (SELECT role_id FROM roles WHERE role_name = $4))
        RETURNING user_id
    `;
    // execute query
    const queryParams = [name, email, password_hash, default_role];
    const result = await db.query(query, queryParams);
    
    if (result.rows.length === 0 ) {
        throw new Error('Failed to create user');
    }

    // log if enabled
    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Created new user with ID: ', result.rows[0].user_id)
    }
    
    return result.rows[0].user_id;
};

const getUserByEmail = async (email) => {
  const query = `
      SELECT user_id FROM users
      WHERE user_email = $1
    `;

  const result = await db.query(query, [email]);
  return result.rows[0] ?? null;
};

const findUserByEmail = async (email) => {
    const query = `
        SELECT u.user_id, u.name, u.email, u.password_hash, r.role_name
        FROM users u
        JOIN roles r ON u.role_id = r.role_id
        WHERE u.email = $1
    `;
    const result = await db.query(query, [email]);
    if (result.rows.length === 0) {
        return null; // not found
    }
    return result.rows[0];
};

const authenticateUser = async (email, password) => {
    const user = await findUserByEmail(email);
    if (!user) {
        return null;
    }
    const passwordMatch = await verifyPassword(password, user.password_hash);
    if (!passwordMatch) {
        return null;
    }

    // remove password before returning
    delete user.password_hash;
    return user;
};

const verifyPassword = async (password, password_hash) => {
    return bcrypt.compare(password, password_hash)
}

const getAllUsers = async () => {
    const query = `SELECT u.name, u.email, r.role_name FROM users u
    JOIN roles r ON u.role_id = r.role_id
    `;
    const result = await db.query(query);
    return result.rows;
};





export { createNewUser, verifyPassword, authenticateUser, findUserByEmail , getAllUsers};
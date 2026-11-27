import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import { config } from './config.js'
import { pool, one } from './db.js'

export async function issueTokens(userId) {
  // delete expired refresh tokens
  await pool.query('DELETE FROM refresh_tokens WHERE user_id = $1 AND expires_at <= NOW()', [userId])

  const accessToken = jwt.sign({ userId }, config.jwt.accessSecret, { expiresIn: config.jwt.accessTtl })
  const refreshToken = jwt.sign({ userId, jti: crypto.randomUUID() }, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshTtl,
  })
  const expiresAt = new Date(jwt.decode(refreshToken).exp * 1000)

  await pool.query(
    'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)',
    [userId, refreshToken, expiresAt]
  )

  return { accessToken, refreshToken }
}

function verifyRefreshToken(token) {
  try {
    return jwt.verify(token, config.jwt.refreshSecret)
  } catch {
    // null if token is invalid or expired
    return null
  }
}

export async function rotateTokens(refreshToken) {
  const payload = verifyRefreshToken(refreshToken)
  if (!payload) return null

  const row = await one(
    'DELETE FROM refresh_tokens WHERE token = $1 AND expires_at > NOW() RETURNING user_id',
    [refreshToken]
  )
  if (!row || row.user_id !== payload.userId) return null

  return issueTokens(row.user_id)
}

export async function revokeToken(refreshToken) {
  await pool.query('DELETE FROM refresh_tokens WHERE token = $1', [refreshToken])
}

// middleware
export function auth(req, res, next) {
  const header = req.headers.authorization
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null
  // 401 if no token
  if (!token) return res.status(401).json({ error: 'Unauthorized' })

  try {
    const payload = jwt.verify(token, config.jwt.accessSecret)
    req.userId = payload.userId
    next()
  } catch {
    // 401 if token is invalid or expired
    res.status(401).json({ error: 'Unauthorized' })
  }
}

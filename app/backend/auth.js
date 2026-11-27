import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import { pool, one } from './db.js'

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'jsAccessSecret'
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'jsRefreshSecret'
const ACCESS_TTL = process.env.ACCESS_TTL || '15m'
const REFRESH_TTL = process.env.REFRESH_TTL || '7d'

export async function issueTokens(userId) {
  // delete expired refresh tokens
  await pool.query('DELETE FROM refresh_tokens WHERE user_id = $1 AND expires_at <= NOW()', [userId])

  const accessToken = jwt.sign({ userId }, ACCESS_SECRET, { expiresIn: ACCESS_TTL })
  const refreshToken = jwt.sign({ userId, jti: crypto.randomUUID() }, REFRESH_SECRET, {
    expiresIn: REFRESH_TTL,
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
    return jwt.verify(token, REFRESH_SECRET)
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
    const payload = jwt.verify(token, ACCESS_SECRET)
    req.userId = payload.userId
    next()
  } catch {
    // 401 if token is invalid or expired
    res.status(401).json({ error: 'Unauthorized' })
  }
}

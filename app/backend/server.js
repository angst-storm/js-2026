import express from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { config } from './config.js'
import { pool, one, initDb } from './db.js'
import { auth, issueTokens, rotateTokens, revokeToken } from './auth.js'

const app = express()
// CORS
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', config.corsOrigin)
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') return res.sendStatus(204)
  next()
})
app.use(express.json())

// validation schemas
const email = z.string().trim().toLowerCase().pipe(z.email('Invalid email'))
const name = z.string().trim().min(1, 'Name is required')
const phone = z.string().trim().default('')
const pwd = z.string().min(4, 'Password must be at least 4 characters')
const nonEmpty = z.string().min(1)
const schemas = {
  register: z.object({ name, email, phone, password: pwd }),
  confirm: z.object({ email, code: nonEmpty }),
  login: z.object({ email, password: nonEmpty }),
  profile: z.object({ name, email, phone }),
  password: z.object({ currentPassword: nonEmpty, newPassword: pwd }),
}

app.post('/register', async (req, res) => {
  const { name, email, phone, password } = schemas.register.parse(req.body)

  const hash = await bcrypt.hash(password, 10)
  try {
    const user = await one(
      'INSERT INTO users (name, email, phone, password_hash) VALUES ($1, $2, $3, $4) RETURNING id, name, email, phone',
      [name, email, phone, hash]
    )
    res.status(201).json(user)
  } catch (err) {
    // email already exists
    if (err.code === '23505') return res.status(409).json({ error: 'Email already exists' })
    throw err
  }
})

app.post('/confirm', async (req, res) => {
  const { email, code } = schemas.confirm.parse(req.body)

  if (code !== config.confirmCode) return res.status(400).json({ error: 'Invalid code' })
  const user = await one('UPDATE users SET confirmed = true WHERE email = $1 RETURNING id', [email])
  if (!user) return res.status(404).json({ error: 'User not found' })

  res.status(200).json({ ok: true })
})

app.post('/login', async (req, res) => {
  const { email, password } = schemas.login.parse(req.body)

  const user = await one('SELECT * FROM users WHERE email = $1', [email])

  // check if user exists and password is correct
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ error: 'Invalid credentials' })
  }

  // check if user is confirmed
  if (!user.confirmed) return res.status(403).json({ error: 'Not confirmed', email: user.email })

  const tokens = await issueTokens(user.id)
  res.json({ ...tokens, user: { id: user.id, name: user.name, email: user.email, phone: user.phone } })
})

app.post('/refresh', async (req, res) => {
  const parsed = z.object({ refreshToken: nonEmpty }).safeParse(req.body)

  const tokens = parsed.success && (await rotateTokens(parsed.data.refreshToken))
  if (!tokens) return res.status(401).json({ error: 'Invalid refresh token' })

  res.json(tokens)
})

app.post('/logout', async (req, res) => {
  const { refreshToken } = z.object({ refreshToken: z.string().optional() }).parse(req.body ?? {})

  if (refreshToken) await revokeToken(refreshToken)

  res.json({ ok: true })
})

app.get('/me', auth, async (req, res) => {
  const user = await one('SELECT id, name, email, phone FROM users WHERE id = $1', [req.userId])

  if (!user) return res.status(401).json({ error: 'Unauthorized' })

  res.json(user)
})

app.put('/me', auth, async (req, res) => {
  const { name, email, phone } = schemas.profile.parse(req.body)

  try {
    const user = await one(
      'UPDATE users SET name = $1, email = $2, phone = $3 WHERE id = $4 RETURNING id, name, email, phone',
      [name, email, phone, req.userId]
    )
    if (!user) return res.status(401).json({ error: 'Unauthorized' })

    res.json(user)
  } catch (err) {
    // email already exists
    if (err.code === '23505') return res.status(409).json({ error: 'Email already exists' })
    throw err
  }
})

app.put('/me/password', auth, async (req, res) => {
  const { currentPassword, newPassword } = schemas.password.parse(req.body)

  const user = await one('SELECT password_hash FROM users WHERE id = $1', [req.userId])
  if (!user) return res.status(401).json({ error: 'Unauthorized' })

  if (!(await bcrypt.compare(currentPassword, user.password_hash))) {
    return res.status(400).json({ error: 'Invalid current password' })
  }

  await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [await bcrypt.hash(newPassword, 10), req.userId])

  res.json({ ok: true })
})

// error handling
app.use((err, _req, res, _next) => {
  // validation errors
  if (err instanceof z.ZodError) return res.status(400).json({ error: err.issues[0].message })
  // JSON parsing errors
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON' })
  // internal server error
  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
})

await initDb()
app.listen(config.port, () => console.log('Listening on http://localhost:' + config.port + ' (confirm code: ' + config.confirmCode + ')'))

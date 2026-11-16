import { createRequire } from 'module'
import { fileURLToPath } from 'url'
import path from 'path'

const require = createRequire(import.meta.url)
const jsonServer = require('json-server')

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const CONFIRM_CODE = '0451'
const tokens = new Map()

const server = jsonServer.create()
const router = jsonServer.router(path.join(__dirname, 'db.json'))
const db = router.db

server.use(jsonServer.defaults())
server.use(jsonServer.bodyParser)

const publicUser = (u) => ({ id: u.id, email: u.email, phone: u.phone, name: u.name })

const auth = (req, res, next) => {
  const user = db.get('users').find({ id: tokens.get(req.headers.authorization?.replace('Bearer ', '')) }).value()
  if (!user) return res.status(401).json({ error: 'Unauthorized' })
  req.user = user
  next()
}

server.post('/register', (req, res) => {
  const user = db.get('users').insert({ ...req.body, confirmed: false }).write()
  res.status(201).json({ id: user.id, email: user.email, phone: user.phone })
})

server.post('/confirm', (req, res) => {
  const { email, code } = req.body
  if (code !== CONFIRM_CODE) return res.status(400).json({ error: 'Invalid code' })
  db.get('users').find({ email }).assign({ confirmed: true }).write()
  res.json({ ok: true })
})

server.post('/login', (req, res) => {
  const user = db.get('users').find({ email: req.body.email }).value()
  if (!user || user.password !== req.body.password) return res.status(401).json({ error: 'Invalid credentials' })
  if (!user.confirmed) return res.status(403).json({ error: 'Not confirmed', email: user.email })
  const token = Math.random().toString(36).slice(2)
  tokens.set(token, user.id)
  res.json({ token, user: publicUser(user) })
})

server.get('/me', auth, (req, res) => res.json(publicUser(req.user)))

server.put('/me', auth, (req, res) => {
  const user = db.get('users').find({ id: req.user.id }).assign(req.body).write()
  res.json(publicUser(user))
})

server.put('/me/password', auth, (req, res) => {
  db.get('users').find({ id: req.user.id }).assign({ password: req.body.newPassword }).write()
  res.json({ ok: true })
})

server.use(router)
server.listen(3001, () => console.log('Mock API http://localhost:3001 (db.json, confirm: 0451)'))

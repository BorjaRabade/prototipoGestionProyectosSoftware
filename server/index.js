import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import dotenv from 'dotenv'
import sql from './db.js'
import { SignJWT, jwtVerify } from 'jose'
import Groq from 'groq-sdk'

dotenv.config()

const app = express()
const port = process.env.PORT || 3000

// Middlewares
app.use(cors({ origin: 'http://localhost:5173', credentials: true }))
app.use(express.json({ limit: '50mb' }))
app.use(cookieParser())

const groq = process.env.GROQ_API_KEY ? new Groq({ apiKey: process.env.GROQ_API_KEY }) : null
const secretKey = new TextEncoder().encode(process.env.JWT_SECRET || 'super-secret-local-dev-key')

// --- MIDDLEWARE AUTENTICACIÓN ---
async function authenticateToken(req, res, next) {
  const token = req.cookies.authToken
  if (!token) return res.status(401).json({ error: 'No autorizado' })
  try {
    const { payload } = await jwtVerify(token, secretKey)
    req.user = payload
    next()
  } catch (err) {
    return res.status(403).json({ error: 'Token inválido' })
  }
}

// --- ENDPOINTS ---

// 1. Auth Login
app.post('/api/auth/login', async (req, res) => {
  const { poliza, fecha_nacimiento } = req.body
  try {
    const users = await sql`
      SELECT id, poliza, nombre, direccion 
      FROM usuarios 
      WHERE poliza = ${poliza} AND fecha_nacimiento = ${fecha_nacimiento}
    `
    if (users.length === 0) {
      return res.status(401).json({ error: 'Credenciales incorrectas' })
    }
    
    const user = users[0]
    const token = await new SignJWT({ id: user.id, poliza: user.poliza })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime('24h')
      .sign(secretKey)
      
    res.cookie('authToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    })
    
    res.json({ success: true, user })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

// Logout endpoint for convenience
app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('authToken')
  res.json({ success: true })
})

// 2. Analyze (Groq Vision)
app.post('/api/analyze', authenticateToken, async (req, res) => {
  const { images } = req.body // Array of base64 strings
  if (!images || images.length === 0) {
    return res.status(400).json({ error: 'No images provided' })
  }
  if (!groq) {
    return res.status(500).json({ error: 'Groq API Key not configured' })
  }

  try {
    // Construct user messages for images
    const content = [
      {
        type: 'text',
        text: 'Analiza estas imágenes de un daño o siniestro de hogar. Devuelve tu análisis EXCLUSIVAMENTE en formato JSON plano sin bloques de código markdown, con la siguiente estructura y nada más: { "tipo_objeto": "string", "tipo_dano": "string", "severidad": "leve|moderado|grave", "descripcion_ia": "string" }.'
      }
    ]

    for (const base64Image of images) {
      // Assuming images are base64 without data type prefix, or handle prefix strip
      const base64Data = base64Image.includes(',') ? base64Image.split(',')[1] : base64Image;
      content.push({
        type: 'image_url',
        image_url: { url: `data:image/jpeg;base64,${base64Data}` } // Assumes jpeg, fallback
      })
    }

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'user',
          content
        }
      ],
      model: 'meta-llama/llama-4-scout-17b-16e-instruct',
      temperature: 0.1,
      response_format: { type: "json_object" }
    })

    const resultString = completion.choices[0]?.message?.content
    res.setHeader('Content-Type', 'application/json')
    res.send(resultString)
  } catch (error) {
    console.error('Analyze error:', error)
    res.status(500).json({ error: 'Error analizando la imagen' })
  }
})

// 3. Partes (List / Create / Get one)
app.get('/api/partes', authenticateToken, async (req, res) => {
  try {
    const partes = await sql`
      SELECT * FROM partes WHERE usuario_id = ${req.user.id} ORDER BY created_at DESC
    `
    res.json(partes)
  } catch (error) {
    console.error('Fetch partes error:', error)
    res.status(500).json({ error: 'Error fetch partes' })
  }
})

app.get('/api/partes/:id', authenticateToken, async (req, res) => {
  try {
    const partes = await sql`
      SELECT * FROM partes WHERE id = ${req.params.id} AND usuario_id = ${req.user.id}
    `
    if (partes.length === 0) return res.status(404).json({ error: 'No encontrado' })
    res.json(partes[0])
  } catch (error) {
    console.error('Fetch parte error:', error)
    res.status(500).json({ error: 'Error detallando parte' })
  }
})

app.post('/api/partes', authenticateToken, async (req, res) => {
  const { descripcion, direccion, fecha_incidente, tipo_objeto, tipo_dano, severidad, descripcion_ia } = req.body
  try {
    const result = await sql`
      INSERT INTO partes (
        usuario_id, descripcion, direccion, fecha_incidente, 
        tipo_objeto, tipo_dano, severidad, descripcion_ia, estado
      ) VALUES (
        ${req.user.id}, ${descripcion}, ${direccion}, ${fecha_incidente}, 
        ${tipo_objeto}, ${tipo_dano}, ${severidad}, ${descripcion_ia}, 'enviado'
      ) RETURNING *
    `
    res.json(result[0])
  } catch (error) {
    console.error('Crear parte error:', error)
    res.status(500).json({ error: 'Error creando parte' })
  }
})

app.listen(port, () => {
  console.log(`Server API listening on http://localhost:${port}`)
})

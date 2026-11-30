import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import taskRoutes from './routes/tasks.js'
import userRoutes from './routes/users.js'

const configuredOrigins = process.env.CORS_ORIGINS
  ?.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

const allowedOrigins = new Set(
  configuredOrigins?.length
    ? configuredOrigins
    : ['http://localhost:5173', 'http://127.0.0.1:5173'],
)

export const app = express()

app.disable('x-powered-by')
app.use(helmet())
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true)
        return
      }

      callback(Object.assign(new Error('Origin is not allowed by CORS.'), { status: 403 }))
    },
  }),
)
app.use(express.json({ limit: '10kb' }))

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})
app.use('/api/tasks', taskRoutes)
app.use('/api/users', userRoutes)

app.use((_request, _response, next) => {
  next(Object.assign(new Error('Route not found.'), { status: 404 }))
})

app.use((error, _request, response, _next) => {
  const isValidationError = error.name === 'ZodError' || error.name === 'ValidationError'
  const isZodError = error.name === 'ZodError'
  const isCastError = error.name === 'CastError'
  const isDuplicateKeyError = error.code === 11000
  const status = isDuplicateKeyError
    ? 409
    : isValidationError || isCastError
      ? 400
      : Number.isInteger(error.status) && error.status >= 400 && error.status < 500
        ? error.status
        : 500

  if (status >= 500) {
    console.error(error)
  }

  response.status(status).json({
    error:
      isDuplicateKeyError
        ? 'A record with that value already exists.'
        : status === 500
          ? 'An unexpected server error occurred.'
          : error.type === 'entity.parse.failed'
            ? 'Request body must be valid JSON.'
            : error.type === 'entity.too.large'
              ? 'Request body exceeds the 10kb limit.'
              : isValidationError
                ? 'Request validation failed.'
                : error.message,
    ...(isZodError && {
      details: error.issues.map(({ message, path }) => ({ message, path })),
    }),
  })
})

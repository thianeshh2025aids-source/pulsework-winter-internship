import { Router } from 'express'
import mongoose from 'mongoose'
import { z } from 'zod'
import User from '../models/User.js'

const router = Router()
const userSchema = z
  .object({
    name: z.string().trim().min(1).max(80),
    email: z.string().trim().email().max(254).toLowerCase(),
  })
  .strict()
const updateUserSchema = userSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, 'Provide at least one user field to update.')

function parseId(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw Object.assign(new Error('User ID is invalid.'), { status: 400 })
  }
  return id
}

function publicUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

router.get('/', async (_request, response) => {
  const users = await User.find().sort({ createdAt: -1 }).limit(100).lean()
  response.json(users.map(publicUser))
})

router.post('/', async (request, response) => {
  const input = userSchema.parse(request.body)
  const user = await User.create(input)
  response.status(201).json(publicUser(user))
})

router.get('/:id', async (request, response) => {
  const user = await User.findById(parseId(request.params.id)).lean()
  if (!user) {
    throw Object.assign(new Error('User not found.'), { status: 404 })
  }
  response.json(publicUser(user))
})

router.patch('/:id', async (request, response) => {
  const input = updateUserSchema.parse(request.body)
  const user = await User.findByIdAndUpdate(parseId(request.params.id), input, {
    new: true,
    runValidators: true,
  }).lean()
  if (!user) {
    throw Object.assign(new Error('User not found.'), { status: 404 })
  }
  response.json(publicUser(user))
})

router.delete('/:id', async (request, response) => {
  const user = await User.findByIdAndDelete(parseId(request.params.id))
  if (!user) {
    throw Object.assign(new Error('User not found.'), { status: 404 })
  }
  response.status(204).end()
})

export default router

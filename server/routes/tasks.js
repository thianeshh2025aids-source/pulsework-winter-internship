import { Router } from 'express'
import mongoose from 'mongoose'
import { z } from 'zod'
import { taskSchema } from '../../src/schemas/taskSchema.js'
import Task from '../models/Task.js'

const router = Router()
const createTaskSchema = taskSchema.extend({ completed: z.boolean().optional() })
const updateTaskSchema = createTaskSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, 'Provide at least one task field to update.')

function parseId(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw Object.assign(new Error('Task ID is invalid.'), { status: 400 })
  }
  return id
}

function publicTask(task) {
  return {
    id: String(task._id),
    title: task.title,
    description: task.description,
    priority: task.priority,
    dueDate: task.dueDate,
    completed: task.completed,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  }
}

router.get('/', async (_request, response) => {
  const tasks = await Task.find().sort({ updatedAt: -1 }).limit(100).lean()
  response.json(tasks.map(publicTask))
})

router.post('/', async (request, response) => {
  const input = createTaskSchema.parse(request.body)
  const task = await Task.create(input)
  response.status(201).json(publicTask(task))
})

router.get('/:id', async (request, response) => {
  const task = await Task.findById(parseId(request.params.id)).lean()
  if (!task) {
    throw Object.assign(new Error('Task not found.'), { status: 404 })
  }
  response.json(publicTask(task))
})

router.patch('/:id', async (request, response) => {
  const input = updateTaskSchema.parse(request.body)
  const task = await Task.findByIdAndUpdate(parseId(request.params.id), input, {
    new: true,
    runValidators: true,
  }).lean()
  if (!task) {
    throw Object.assign(new Error('Task not found.'), { status: 404 })
  }
  response.json(publicTask(task))
})

router.delete('/:id', async (request, response) => {
  const task = await Task.findByIdAndDelete(parseId(request.params.id))
  if (!task) {
    throw Object.assign(new Error('Task not found.'), { status: 404 })
  }
  response.status(204).end()
})

export default router

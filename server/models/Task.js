import mongoose from 'mongoose'

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 250, default: '' },
    priority: { type: String, enum: ['Low', 'Medium', 'High'], required: true },
    dueDate: { type: String, default: '' },
    completed: { type: Boolean, default: false },
  },
  { timestamps: true, strict: 'throw' },
)

export default mongoose.model('Task', taskSchema)

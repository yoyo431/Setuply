import { Schema, model } from 'mongoose'
import { baseOptions, newId } from './common.js'

const categorySchema = new Schema(
  {
    _id: { type: String, default: newId('cat') },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    icon: { type: String, default: 'Package' },
    active: { type: Boolean, default: true },
  },
  baseOptions,
)

export const Category = model('Category', categorySchema)

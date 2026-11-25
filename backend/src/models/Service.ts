import { Schema, model } from 'mongoose';

const serviceSchema = new Schema(
  {
    name: { type: String, required: [true, 'El nombre es obligatorio'], trim: true },
    description: { type: String, trim: true },
    durationMin: { type: Number, required: true, min: 5 },
    price: { type: Number, required: true, min: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default model('Service', serviceSchema);
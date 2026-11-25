import { Schema, model } from 'mongoose';

const clientSchema = new Schema(
  {
    name: { type: String, required: [true, 'El nombre es obligatorio'], trim: true },
    phone: { type: String, trim: true },
    email: { type: String, lowercase: true, trim: true },
    notes: { type: String },
    user: { type: Schema.Types.ObjectId, ref: 'User' }, 
  },
  { timestamps: true }
);

export default model('Client', clientSchema);
import mongoose from 'mongoose';

const routeSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    from: { type: String, required: true, trim: true },
    to: { type: String, required: true, trim: true },
    type: { type: String, required: true, enum: ['Bus', 'Train', 'Aeroplane'] },
    operator: { type: String, required: true, trim: true },
    departure: { type: String, default: '' },
    arrival: { type: String, default: '' },
    durationHours: { type: Number, default: 0, min: 0 },
    durationLabel: { type: String, default: '' },
    estimatedFare: { type: Number, required: true, min: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Route', routeSchema);

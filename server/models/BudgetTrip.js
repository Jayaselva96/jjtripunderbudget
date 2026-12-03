import mongoose from 'mongoose';

const budgetTripSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    tier: { type: String, required: true, trim: true },
    maxBudget: { type: Number, required: true, min: 0 },
    destinationId: { type: String, required: true, trim: true },
    destination: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    estimatedTotal: { type: Number, required: true, min: 0 },
    duration: { type: String, default: '' },
    season: { type: String, default: '' },
    highlights: { type: String, default: '' },
    image: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('BudgetTrip', budgetTripSchema);

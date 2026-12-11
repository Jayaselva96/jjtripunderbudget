import mongoose from 'mongoose';

const savedTripSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    title: { type: String, required: true, trim: true },
    destinationId: { type: String, trim: true },
    destination: { type: String, required: true, trim: true },
    state: { type: String, default: '' },
    budget: { type: Number, required: true, min: 0 },
    days: { type: Number, default: 1, min: 1 },
    travelers: { type: Number, default: 1, min: 1 },
    notes: { type: String, default: '' },
    itinerary: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model('SavedTrip', savedTripSchema);

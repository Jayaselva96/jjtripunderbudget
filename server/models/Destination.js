import mongoose from 'mongoose';

const destinationSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    dailyBudget: { type: Number, required: true, min: 0 },
    popular: { type: Boolean, default: false },
    hiddenGem: { type: Boolean, default: false },
    image: { type: String, default: '' },
    shortDesc: { type: String, default: '' },
    attractions: [{ type: String }],
    thingsToDo: [{ type: String }],
    bestTime: { type: String, default: '' },
    duration: { type: String, default: '' },
    localFood: { type: String, default: '' },
    travelTips: { type: String, default: '' },
    nearby: [{ type: String }],
    stayCost: { type: String, default: '' },
    foodCost: { type: String, default: '' },
    localTransport: { type: String, default: '' },
    itinerary: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model('Destination', destinationSchema);

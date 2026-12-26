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
    published: { type: Boolean, default: true },
    image: { type: String, default: '' },
    shortDesc: { type: String, default: '' },
    lat: { type: Number, default: null },
    lng: { type: Number, default: null },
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
    accommodations: [
      {
        name: { type: String, trim: true },
        type: { type: String, trim: true },
        priceRange: { type: String, trim: true },
        notes: { type: String, trim: true },
      },
    ],
    itinerary: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model('Destination', destinationSchema);

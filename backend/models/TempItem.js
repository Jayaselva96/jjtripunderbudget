import mongoose from 'mongoose';

const tempItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    message: { type: String, default: '' },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export default mongoose.model('TempItem', tempItemSchema);

import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    vehicleNumber: {
      type: String,
      required: [true, 'Vehicle number is required'],
      trim: true,
      uppercase: true,
    },
    brand: {
      type: String,
      required: [true, 'Brand is required'],
      trim: true,
    },
    model: {
      type: String,
      required: [true, 'Model is required'],
      trim: true,
    },
    color: {
      type: String,
      required: [true, 'Color is required'],
      trim: true,
    },
    fuelType: {
      type: String,
      enum: ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'LPG'],
      required: true,
    },
    registrationYear: {
      type: Number,
      required: [true, 'Registration year is required'],
      min: [1900, 'Invalid year'],
      max: [new Date().getFullYear() + 1, 'Invalid year'],
    },
    vehicleType: {
      type: String,
      enum: ['Car', 'Motorcycle', 'Truck', 'Bus', 'Van', 'SUV', 'Other'],
      required: true,
    },
    smartTagId: {
      type: String,
      unique: true,
      required: true,
      index: true,
    },
    qrCode: {
      dataUrl: String,
      cloudinaryUrl: String,
    },
    image: {
      public_id: String,
      url: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    parkingLocation: {
      lat: Number,
      lng: Number,
      address: String,
      updatedAt: Date,
    },
    parkingHistory: [{
      lat: Number,
      lng: Number,
      address: String,
      parkedAt: { type: Date, default: Date.now },
    }],
    messageCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

vehicleSchema.index({ owner: 1, vehicleNumber: 1 });
vehicleSchema.index({ smartTagId: 1 });

export default mongoose.model('Vehicle', vehicleSchema);

import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    action: {
      type: String,
      required: true,
    },
    entity: {
      type: String,
      enum: ['user', 'vehicle', 'message', 'notification', 'system'],
    },
    entityId: mongoose.Schema.Types.ObjectId,
    details: mongoose.Schema.Types.Mixed,
    ip: String,
  },
  { timestamps: true }
);

activitySchema.index({ createdAt: -1 });

export default mongoose.model('ActivityLog', activitySchema);

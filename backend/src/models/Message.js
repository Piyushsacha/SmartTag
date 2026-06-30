import mongoose from 'mongoose';

const MESSAGE_CATEGORIES = [
  'Parking Issue',
  'Lights On',
  'Window Open',
  'Accident',
  'Emergency',
  'Other',
];

const messageSchema = new mongoose.Schema(
  {
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: true,
      index: true,
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    content: {
      type: String,
      required: [true, 'Message content is required'],
      maxlength: [1000, 'Message cannot exceed 1000 characters'],
    },
    category: {
      type: String,
      enum: MESSAGE_CATEGORIES,
      required: true,
    },
    isEmergency: {
      type: Boolean,
      default: false,
    },
    isSpam: {
      type: Boolean,
      default: false,
    },
    aiSummary: String,
    aiSentiment: {
      type: String,
      enum: ['positive', 'neutral', 'negative', 'rude'],
    },
    location: {
      lat: Number,
      lng: Number,
      address: String,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
    reply: {
      content: String,
      repliedAt: Date,
    },
    senderIp: String,
    translatedContent: {
      language: String,
      text: String,
    },
  },
  { timestamps: true }
);

messageSchema.index({ recipient: 1, createdAt: -1 });
messageSchema.index({ vehicle: 1, createdAt: -1 });

export { MESSAGE_CATEGORIES };
export default mongoose.model('Message', messageSchema);

import mongoose from 'mongoose';

const queueItemSchema = new mongoose.Schema({
    number: { type: Number, required: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    status: { type: String, enum: ['waiting', 'in-progress', 'done', 'skipped'], default: 'waiting' },
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' }
});

const tokenQueueSchema = new mongoose.Schema({
    clinicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clinic', required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    date: { type: String, required: true }, // Format: YYYY-MM-DD
    currentTokenNumber: { type: Number, default: 0 },
    totalCount: { type: Number, default: 0 },
    servedCount: { type: Number, default: 0 },
    queue: [queueItemSchema]
}, { timestamps: true });

// Ensure one queue per doctor per day
tokenQueueSchema.index({ doctorId: 1, date: 1 }, { unique: true });

const TokenQueue = mongoose.model('TokenQueue', tokenQueueSchema);
export default TokenQueue;

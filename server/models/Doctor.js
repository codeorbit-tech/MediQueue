import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema({
    clinicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clinic', required: true },
    name: { type: String, required: true },
    specialty: { type: String, required: true },
    availableDays: [{ type: String }],
    isAvailable: { type: Boolean, default: true },
    image: { type: String, default: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&fit=crop' }
}, { timestamps: true });

const Doctor = mongoose.model('Doctor', doctorSchema);
export default Doctor;

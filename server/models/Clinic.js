import mongoose from 'mongoose';

const clinicSchema = new mongoose.Schema({
    name: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    phone: { type: String, required: true },
    workingHours: { type: String, required: true },
    active: { type: Boolean, default: true },
    isOpen: { type: Boolean, default: true },
    rating: { type: Number, default: 4.5 },
    image: { type: String, default: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600&h=400&fit=crop' },
    description: { type: String, required: true },
}, { timestamps: true });

const Clinic = mongoose.model('Clinic', clinicSchema);
export default Clinic;

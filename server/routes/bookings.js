import express from 'express';
import Booking from '../models/Booking.js';
import TokenQueue from '../models/TokenQueue.js';
import mongoose from 'mongoose';

const router = express.Router();

// GET patient's bookings by phone
router.get('/', async (req, res) => {
    try {
        const { phone } = req.query;
        if (!phone) return res.status(400).json({ message: 'Phone number required' });

        const bookings = await Booking.find({ phone })
            .populate('clinicId', 'name city')
            .populate('doctorId', 'name specialty')
            .sort({ date: -1 });

        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// POST create new booking
router.post('/', async (req, res) => {

    try {
        const { clinicId, doctorId, patientName, phone, date } = req.body;

        if (!clinicId || !doctorId || !patientName || !phone || !date) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Check if clinic is open
        const clinic = await mongoose.model('Clinic').findById(clinicId);
        if (clinic && clinic.isOpen === false) {
            return res.status(400).json({ message: 'Clinic is currently closed' });
        }

        // Check if doctor is available
        const doctor = await mongoose.model('Doctor').findById(doctorId);
        if (doctor && doctor.isAvailable === false) {
            return res.status(400).json({ message: 'Doctor is currently unavailable' });
        }

        // 1. Get or create today's queue for the doctor
        let queue = await TokenQueue.findOne({ doctorId, date });

        if (!queue) {
            queue = new TokenQueue({
                clinicId,
                doctorId,
                date,
                currentTokenNumber: 0,
                totalCount: 0,
                servedCount: 0,
                queue: []
            });
        }

        // 2. Generate token number
        const tokenNumber = queue.totalCount + 1;
        queue.totalCount = tokenNumber;

        // 3. Create the booking record
        const booking = new Booking({
            clinicId,
            doctorId,
            patientName,
            phone,
            date,
            tokenNumber,
            status: 'upcoming'
        });

        const savedBooking = await booking.save();

        // 4. Add to the TokenQueue
        queue.queue.push({
            number: tokenNumber,
            name: patientName,
            phone: phone,
            status: 'waiting',
            bookingId: savedBooking._id
        });

        await queue.save();

        res.status(201).json(savedBooking);
    } catch (error) {
        console.error("Booking API Error:", error);
        res.status(400).json({ message: error.message });
    }
});

export default router;

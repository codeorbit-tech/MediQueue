import express from 'express';
import Doctor from '../models/Doctor.js';

const router = express.Router();

// GET all doctors (optionally filter by clinicId)
router.get('/', async (req, res) => {
    try {
        const filter = req.query.clinicId ? { clinicId: req.query.clinicId } : {};
        // Populate clinic name for convenience in UI
        const doctors = await Doctor.find(filter).populate('clinicId', 'name');
        res.json(doctors);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// GET single doctor by ID
router.get('/:id', async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id).populate('clinicId', 'name');
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
        res.json(doctor);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// POST new doctor
router.post('/', async (req, res) => {
    try {
        const doctor = new Doctor(req.body);
        const createdDoctor = await doctor.save();
        res.status(201).json(createdDoctor);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// PUT update doctor
router.put('/:id', async (req, res) => {
    try {
        const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
        res.json(doctor);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// PATCH toggle doctor availability
router.patch('/:id/toggle-availability', async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id);
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
        
        // Ensure isAvailable exists on older documents fallback
        const currentStatus = doctor.isAvailable === undefined ? true : doctor.isAvailable;
        doctor.isAvailable = !currentStatus;
        
        await doctor.save();
        res.json(doctor);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// DELETE doctor
router.delete('/:id', async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id);
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

        await doctor.deleteOne();
        res.json({ message: 'Doctor removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;

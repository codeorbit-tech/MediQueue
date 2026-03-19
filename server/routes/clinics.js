import express from 'express';
import Clinic from '../models/Clinic.js';
import Doctor from '../models/Doctor.js';
import TokenQueue from '../models/TokenQueue.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

// GET all active clinics
router.get('/', async (req, res) => {
    try {
        const clinics = await Clinic.find({ active: true });
        res.json(clinics);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// GET all clinics (for admin)
router.get('/all', async (req, res) => {
    try {
        const clinics = await Clinic.find();
        res.json(clinics);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// GET single clinic by ID
router.get('/:id', async (req, res) => {
    try {
        const clinic = await Clinic.findById(req.params.id);
        if (!clinic) return res.status(404).json({ message: 'Clinic not found' });
        res.json(clinic);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// Custom middleware to capture Multer errors
const handleUpload = (req, res, next) => {
    upload.single('image')(req, res, (err) => {
        if (err) {
            console.error("MULTER ERROR:", err);
            return res.status(400).json({ message: `Image Upload Failed: ${err.message}` });
        }
        next();
    });
};

// POST new clinic
router.post('/', handleUpload, async (req, res) => {
    try {
        console.log("☁️ CLOUDINARY UPLOAD SUCCESS: ", req.file);

        // ✅ Cloudinary already gives URL
        const imageUrl = req.file?.path;

        const clinic = new Clinic({
            ...req.body,
            ...(imageUrl && { image: imageUrl })
        });

        const createdClinic = await clinic.save();
        res.status(201).json(createdClinic);

    } catch (error) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }

});

// PUT update clinic
router.put('/:id', handleUpload, async (req, res) => {
    try {
        const updates = { ...req.body };

        if (req.file) {
            updates.image = req.file.path;
        }

        const clinic = await Clinic.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true }
        );

        if (!clinic) return res.status(404).json({ message: 'Clinic not found' });

        res.json(clinic);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }

});

// PATCH toggle clinic active status
router.patch('/:id/toggle', async (req, res) => {
    try {
        const clinic = await Clinic.findById(req.params.id);
        if (!clinic) return res.status(404).json({ message: 'Clinic not found' });

        clinic.active = !clinic.active;
        await clinic.save();

        res.json(clinic);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }

});

// PATCH toggle clinic open/close status
router.patch('/:id/toggle-open', async (req, res) => {
    try {
        const clinic = await Clinic.findById(req.params.id);
        if (!clinic) return res.status(404).json({ message: 'Clinic not found' });

        const currentStatus = clinic.isOpen === undefined ? true : clinic.isOpen;
        clinic.isOpen = !currentStatus;

        await clinic.save();
        res.json(clinic);

    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }

});

// DELETE clinic
router.delete('/:id', async (req, res) => {
    try {
        const clinic = await Clinic.findById(req.params.id);
        if (!clinic) return res.status(404).json({ message: 'Clinic not found' });

        await Doctor.deleteMany({ clinicId: clinic._id });
        await TokenQueue.deleteMany({ clinicId: clinic._id });
        await clinic.deleteOne();

        res.json({ message: 'Clinic removed' });

    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }

});

export default router;
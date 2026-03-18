import express from 'express';
import Assistant from '../models/Assistant.js';

const router = express.Router();

// GET all assistants (optionally filter by clinicId)
router.get('/', async (req, res) => {
    try {
        const filter = req.query.clinicId ? { clinicId: req.query.clinicId } : {};
        const assistants = await Assistant.find(filter).select('-password').populate('clinicId', 'name');
        res.json(assistants);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// POST new assistant (Admin only)
router.post('/', async (req, res) => {
    try {
        const { name, email, phone, password, clinicId } = req.body;

        const exists = await Assistant.findOne({ email });
        if (exists) return res.status(400).json({ message: 'Assistant with this email already exists' });

        const assistant = await Assistant.create({
            name, email, phone, password, clinicId
        });

        res.status(201).json({
            _id: assistant._id,
            name: assistant.name,
            email: assistant.email,
            clinicId: assistant.clinicId
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// PUT update assistant
router.put('/:id', async (req, res) => {
    try {
        const assistant = await Assistant.findById(req.params.id);
        if (!assistant) return res.status(404).json({ message: 'Assistant not found' });

        assistant.name = req.body.name || assistant.name;
        assistant.email = req.body.email || assistant.email;
        assistant.phone = req.body.phone || assistant.phone;
        if (req.body.clinicId) assistant.clinicId = req.body.clinicId;

        // Only update password if provided
        if (req.body.password) {
            assistant.password = req.body.password;
        }

        const updated = await assistant.save();
        res.json({
            _id: updated._id,
            name: updated.name,
            email: updated.email,
            phone: updated.phone
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// PATCH toggle active status
router.patch('/:id/toggle', async (req, res) => {
    try {
        const assistant = await Assistant.findById(req.params.id);
        if (!assistant) return res.status(404).json({ message: 'Assistant not found' });

        assistant.active = !assistant.active;
        await assistant.save();

        res.json({ message: `Assistant ${assistant.active ? 'activated' : 'deactivated'}` });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// DELETE assistant
router.delete('/:id', async (req, res) => {
    try {
        const assistant = await Assistant.findById(req.params.id);
        if (!assistant) return res.status(404).json({ message: 'Assistant not found' });

        await assistant.deleteOne();
        res.json({ message: 'Assistant removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;

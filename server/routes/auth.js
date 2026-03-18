import express from 'express';
import jwt from 'jsonwebtoken';
import Assistant from '../models/Assistant.js';
import Admin from '../models/Admin.js';

const router = express.Router();

const generateToken = (id, role, clinicId = null) => {
    return jwt.sign({ id, role, clinicId }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// POST Assistant Login
router.post('/assistant/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const assistant = await Assistant.findOne({ email }).populate('clinicId', 'name');
        if (assistant && (await assistant.matchPassword(password))) {
            if (!assistant.active) return res.status(401).json({ message: 'Account disabled' });

            res.json({
                _id: assistant._id,
                name: assistant.name,
                email: assistant.email,
                role: 'assistant',
                clinic: assistant.clinicId,
                token: generateToken(assistant._id, 'assistant', assistant.clinicId._id)
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// POST Admin Login
router.post('/admin/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const admin = await Admin.findOne({ email });
        if (admin && (await admin.matchPassword(password))) {
            res.json({
                _id: admin._id,
                name: admin.name,
                email: admin.email,
                role: 'admin',
                token: generateToken(admin._id, 'admin')
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;

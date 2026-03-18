import express from 'express';
import TokenQueue from '../models/TokenQueue.js';

const router = express.Router();

// GET all active queues for a clinic today
router.get('/clinic/:clinicId/today', async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const queues = await TokenQueue.find({ clinicId: req.params.clinicId, date: today })
            .populate('doctorId', 'name specialty');
        res.json(queues);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// GET specific doctor's queue for today (or specific date)
router.get('/:doctorId/today', async (req, res) => {
    try {
        const targetDate = req.query.date || new Date().toLocaleDateString('en-CA');
        let queue = await TokenQueue.findOne({ doctorId: req.params.doctorId, date: targetDate })
            .populate('doctorId', 'name specialty');

        // If no queue exists for the date, return empty shell
        if (!queue) {
            return res.json({ doctorId: req.params.doctorId, date: targetDate, queue: [], totalCount: 0, servedCount: 0, currentTokenNumber: 0 });
        }

        res.json(queue);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// POST mark current token as done and move to next
router.post('/:doctorId/next', async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const queueDoc = await TokenQueue.findOne({ doctorId: req.params.doctorId, date: today });
        if (!queueDoc) return res.status(404).json({ message: 'No queue found for today' });

        const q = queueDoc.queue;

        // Find currently in-progress token and mark done
        const currentIdx = q.findIndex(t => t.status === 'in-progress');
        if (currentIdx >= 0) {
            q[currentIdx].status = 'done';
            queueDoc.servedCount += 1;
        }

        // Find next waiting and mark in-progress
        const nextIdx = q.findIndex(t => t.status === 'waiting');
        if (nextIdx >= 0) {
            q[nextIdx].status = 'in-progress';
            queueDoc.currentTokenNumber = q[nextIdx].number;
        }

        await queueDoc.save();

        // Emit real-time event
        const io = req.app.get('io');
        io.to(`clinic_${queueDoc.clinicId}`).emit('token_update', {
            doctorId: queueDoc.doctorId,
            type: 'NEXT',
            queue: queueDoc
        });

        res.json(queueDoc);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// POST skip current token
router.post('/:doctorId/skip', async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const queueDoc = await TokenQueue.findOne({ doctorId: req.params.doctorId, date: today });
        if (!queueDoc) return res.status(404).json({ message: 'No queue found for today' });

        const q = queueDoc.queue;

        const currentIdx = q.findIndex(t => t.status === 'in-progress');
        if (currentIdx >= 0) q[currentIdx].status = 'skipped';

        const nextIdx = q.findIndex(t => t.status === 'waiting');
        if (nextIdx >= 0) {
            q[nextIdx].status = 'in-progress';
            queueDoc.currentTokenNumber = q[nextIdx].number;
        }

        await queueDoc.save();

        const io = req.app.get('io');
        io.to(`clinic_${queueDoc.clinicId}`).emit('token_update', {
            doctorId: queueDoc.doctorId,
            type: 'SKIP',
            queue: queueDoc
        });

        res.json(queueDoc);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// POST register walk-in patient directly to queue
router.post('/:doctorId/walkin', async (req, res) => {
    try {
        const { name, phone, clinicId } = req.body;
        if (!name || !phone || !clinicId) return res.status(400).json({ message: 'Name, phone, and clinicId required' });

        const today = new Date().toISOString().split('T')[0];
        let queueDoc = await TokenQueue.findOne({ doctorId: req.params.doctorId, date: today });

        if (!queueDoc) {
            queueDoc = new TokenQueue({
                clinicId,
                doctorId: req.params.doctorId,
                date: today,
                currentTokenNumber: 0,
                totalCount: 0,
                servedCount: 0,
                queue: []
            });
        }

        const tokenNumber = queueDoc.totalCount + 1;
        queueDoc.totalCount = tokenNumber;

        queueDoc.queue.push({
            number: tokenNumber,
            name,
            phone,
            status: 'waiting'
        });

        await queueDoc.save();

        const io = req.app.get('io');
        io.to(`clinic_${clinicId}`).emit('token_update', {
            doctorId: queueDoc.doctorId,
            type: 'WALKIN',
            queue: queueDoc
        });

        res.status(201).json({ tokenNumber, queue: queueDoc });
    } catch (error) {
        console.error("Walkin ERROR:", error);
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;

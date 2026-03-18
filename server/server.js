import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import connectDB from './config/db.js';

// Route imports
import clinicRoutes from './routes/clinics.js';
import doctorRoutes from './routes/doctors.js';
import bookingRoutes from './routes/bookings.js';
import tokenRoutes from './routes/tokens.js';
import authRoutes from './routes/auth.js';
import assistantRoutes from './routes/assistants.js';
import Admin from './models/Admin.js';

// Load env vars from server/.env regardless of cwd
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '.env') });

// Connect to database
connectDB().then(() => {
    Admin.seedAdmin();
});

const app = express();
const httpServer = createServer(app);

// Setup Socket.io
const io = new Server(httpServer, {
    cors: {
        origin: '*', // Allow all origins for dev
        methods: ['GET', 'POST']
    }
});

app.use(cors());
app.use(express.json());

// Make io accessible to routes
app.set('io', io);

// Socket.io connection
io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    socket.on('join_clinic_room', (clinicId) => {
        socket.join(`clinic_${clinicId}`);
        console.log(`Socket ${socket.id} joined room clinic_${clinicId}`);
    });

    socket.on('leave_clinic_room', (clinicId) => {
        socket.leave(`clinic_${clinicId}`);
        console.log(`Socket ${socket.id} left room clinic_${clinicId}`);
    });

    socket.on('disconnect', () => {
        console.log(`Socket disconnected: ${socket.id}`);
    });
});

// Mount routers
app.use('/api/clinics', clinicRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/tokens', tokenRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/assistants', assistantRoutes);

// Basic route
app.get('/', (req, res) => {
    res.send('MediQueue API is running...');
});

// Start Server
const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

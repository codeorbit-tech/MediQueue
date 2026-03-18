import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const adminSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }
}, { timestamps: true });

// Hash password before saving
adminSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Compare password method
adminSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

const Admin = mongoose.model('Admin', adminSchema);

// Auto-seed admin if it doesn't exist
Admin.seedAdmin = async function () {
    try {
        const email = 'codeorbit.technologies2026@gmail.com';
        // Force re-seed every time for now to ensure credentials stick
        await this.deleteOne({ email });
        console.log('Seeding super admin...');
        await this.create({
            name: 'CodeOrbit Super Admin',
            email: email,
            password: 'MediQueue@2026'
        });
        console.log('Super admin seeded!');
    } catch (error) {
        console.error('Seed error:', error);
    }
};

export default Admin;

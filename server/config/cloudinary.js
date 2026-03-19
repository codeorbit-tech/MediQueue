import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load env vars explicitly to avoid ES Module import hoisting bugs
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '../.env') }); 

console.log("☁️ CLOUDINARY CONFIG LOADED:", {
    name: process.env.CLOUDINARY_CLOUD_NAME || 'MISSING',
    key: process.env.CLOUDINARY_API_KEY ? 'PRESENT' : 'MISSING',
    secret: process.env.CLOUDINARY_API_SECRET ? 'PRESENT' : 'MISSING'
});

cloudinary.config({
    cloud_name: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
    api_key: (process.env.CLOUDINARY_API_KEY || '').trim(),
    api_secret: (process.env.CLOUDINARY_API_SECRET || '').trim(),
});

const storage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: 'mediqueue/clinics',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        transformation: [{ width: 800, height: 500, crop: 'fill', quality: 'auto' }],
    },
});

export const upload = multer({ storage });
export default cloudinary;

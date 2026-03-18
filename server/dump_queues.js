import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const TokenQueue = mongoose.model('TokenQueue', new mongoose.Schema({}, { strict: false }));

async function dump() {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/mediqueue');
    const queues = await TokenQueue.find({});
    console.log(JSON.stringify(queues, null, 2));
    await mongoose.disconnect();
}

dump();

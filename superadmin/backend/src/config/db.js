import mongoose from 'mongoose';

/**
 * Connect to the shared rocKo Atelier MongoDB Atlas database (rocko_earbuds).
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables');
  }
  const conn = await mongoose.connect(uri);
  console.log(`SuperAdmin DB Connected: ${conn.connection.host} (db: ${conn.connection.name})`);
  return conn;
};

export default connectDB;

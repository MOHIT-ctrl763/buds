import mongoose from 'mongoose';

/**
 * Connect to MongoDB Atlas using MONGODB_URI from environment variables.
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables');
  }

  const conn = await mongoose.connect(uri);
  console.log(`MongoDB Connected: ${conn.connection.host} (db: ${conn.connection.name})`);
  return conn;
};

export default connectDB;

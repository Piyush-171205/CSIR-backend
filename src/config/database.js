import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer = null;

export const getMemoryServer = () => memoryServer;

const connectDB = async () => {
  try {
    const uriFromEnv = process.env.MONGODB_URI;
    const uri = uriFromEnv && uriFromEnv.trim().length > 0 ? uriFromEnv.trim() : null;

    if (!uri) {
      memoryServer = await MongoMemoryServer.create();
      const memUri = memoryServer.getUri();
      const conn = await mongoose.connect(memUri, {});
      console.log(`✅ MongoDB (in-memory) Connected: ${conn.connection.host}`);
      console.log(`✅ Database Name: ${conn.connection.name}`);
      return conn;
    }

    const conn = await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`✅ Database Name: ${conn.connection.name}`);
    
    return conn;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    // Fallback to in-memory MongoDB for local dev when Atlas/local Mongo isn't reachable.
    try {
      memoryServer = await MongoMemoryServer.create();
      const memUri = memoryServer.getUri();
      const conn = await mongoose.connect(memUri, {});
      console.log(`✅ MongoDB (in-memory fallback) Connected: ${conn.connection.host}`);
      console.log(`✅ Database Name: ${conn.connection.name}`);
      return conn;
    } catch (fallbackError) {
      console.error(`❌ MongoDB Fallback Error: ${fallbackError.message}`);
      return null;
    }
  }
};

export default connectDB;
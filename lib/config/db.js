import mongoose from "mongoose";

const cached = globalThis.mongooseConnectionCache ||
    (globalThis.mongooseConnectionCache = { connection: null, promise: null });

export const ConnectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    const uri = process.env.MONGODB_URI;
    if (!uri) {
        throw new Error("MONGODB_URI is not configured.");
    }

    if (!cached.promise) {
        cached.promise = mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    }

    try {
        cached.connection = await cached.promise;
        return cached.connection;
    } catch (error) {
        cached.promise = null;
        console.error("MongoDB connection failed:", error);
        throw error;
    }
};

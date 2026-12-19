import mongoose from "mongoose";
import config from "./config.js";
import seedInitialAlbums from "../utils/seed.js";

let connectionPromise;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (mongoose.connection.readyState === 2 && connectionPromise) {
    return connectionPromise;
  }

  if (!config.mongoUrl) {
    throw new Error("MONGO_URI is not configured.");
  }

  connectionPromise = mongoose
    .connect(config.mongoUrl)
    .then(async () => {
      console.log("MongoDB connected successfully.");
      await seedInitialAlbums();
      return mongoose.connection;
    })
    .catch((error) => {
      connectionPromise = null;
      console.error("MongoDB connection failed.", error);
      throw error;
    });

  return connectionPromise;
};

export default connectDB;

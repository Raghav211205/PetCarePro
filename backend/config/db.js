const mongoose = require("mongoose");

let cachedPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!cachedPromise) {
    cachedPromise = mongoose.connect(process.env.MONGO_URI).then((conn) => {
      console.log("MongoDB Connected 💕");
      return conn;
    }).catch((error) => {
      cachedPromise = null;
      console.error("❌ MongoDB Connection Error:", error.message);
      console.error("👉 Please ensure MongoDB is running (e.g. 'net start MongoDB' or start MongoDB in Windows Services)");
      throw error;
    });
  }

  return cachedPromise;
};

module.exports = connectDB;

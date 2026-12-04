const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected 💕");
  } catch (error) {
    console.error("❌ MongoDB Connection Error:", error.message);
    console.error("👉 Please ensure MongoDB is running (e.g. 'net start MongoDB' or start MongoDB in Windows Services)");
  }
};

module.exports = connectDB;

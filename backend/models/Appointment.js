const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
  pet: { type: mongoose.Schema.Types.ObjectId, ref: "Pet" },
  date: Date,
  reason: String,
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  amount: { type: Number, default: 500 },
  currency: { type: String, default: "INR" },
  paymentStatus: {
    type: String,
    enum: ["pending", "paid", "failed"],
    default: "pending",
  },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  razorpaySignature: String,
});

module.exports = mongoose.model("Appointment", appointmentSchema);

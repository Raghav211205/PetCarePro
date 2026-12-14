const crypto = require("crypto");
const Razorpay = require("razorpay");
const Appointment = require("../models/Appointment");

const APPOINTMENT_FEE_INR = 500;

function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return null;
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

const getAppointments = async (req, res) => {
  const appointments = await Appointment.find({ owner: req.user.id }).populate(
    "pet"
  );
  res.json(appointments);
};

const getAppointmentById = async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  res.json(appointment);
};

const createAppointment = async (req, res) => {
  const { pet, date, reason } = req.body;
  const appointment = await Appointment.create({
    pet,
    date,
    reason,
    owner: req.user.id,
  });
  res.json(appointment);
};

const createOrder = async (req, res) => {
  try {
    const { pet, date, reason } = req.body;
    if (!pet || !date || !reason) {
      return res
        .status(400)
        .json({ message: "Pet, date, and reason are required." });
    }

    const razorpay = getRazorpayClient();
    if (!razorpay) {
      return res.status(503).json({
        message:
          "Razorpay is not configured on the server. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to backend/.env.",
      });
    }

    const order = await razorpay.orders.create({
      amount: APPOINTMENT_FEE_INR * 100, // amount in paise
      currency: "INR",
      receipt: `appt_${req.user.id}_${Date.now()}`.slice(0, 40),
      notes: {
        petId: String(pet),
        ownerId: String(req.user.id),
      },
    });

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      feeInr: APPOINTMENT_FEE_INR,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Error creating Razorpay order:", error);
    res.status(500).json({ message: "Failed to initiate Razorpay payment." });
  }
};

const verifyPaymentAndCreateAppointment = async (req, res) => {
  try {
    const {
      pet,
      date,
      reason,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !pet ||
      !date ||
      !reason ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res
        .status(400)
        .json({ message: "Missing booking or payment verification details." });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return res
        .status(503)
        .json({ message: "Razorpay secret is not configured on the server." });
    }

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const sigBuffer = Buffer.from(razorpay_signature, "utf8");
    const expectedBuffer = Buffer.from(expectedSignature, "utf8");

    if (
      sigBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(sigBuffer, expectedBuffer)
    ) {
      return res.status(400).json({ message: "Invalid payment signature." });
    }

    const appointment = await Appointment.create({
      pet,
      date,
      reason,
      owner: req.user.id,
      amount: APPOINTMENT_FEE_INR,
      currency: "INR",
      paymentStatus: "paid",
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    });

    res.status(201).json({
      message: "Payment verified and appointment booked!",
      appointment,
    });
  } catch (error) {
    console.error("Error verifying Razorpay payment:", error);
    res.status(500).json({ message: "Failed to verify payment." });
  }
};

const updateAppointment = async (req, res) => {
  const { date, reason } = req.body;
  const appointment = await Appointment.findByIdAndUpdate(
    req.params.id,
    { date, reason },
    { new: true }
  );
  res.json(appointment);
};

const deleteAppointment = async (req, res) => {
  await Appointment.findByIdAndDelete(req.params.id);
  res.json({ msg: "Appointment removed" });
};

const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find().populate("pet");
    res.json(appointments);
  } catch (error) {
    console.error("Error fetching all appointments:", error);
    res
      .status(500)
      .json({ message: "Server error fetching all appointments" });
  }
};

module.exports = {
  getAppointments,
  getAppointmentById,
  createAppointment,
  createOrder,
  verifyPaymentAndCreateAppointment,
  updateAppointment,
  deleteAppointment,
  getAllAppointments,
};

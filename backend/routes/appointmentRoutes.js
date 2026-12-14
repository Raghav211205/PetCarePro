const express = require("express");
const router = express.Router();
const {
  getAppointments,
  getAppointmentById,
  createAppointment,
  createOrder,
  verifyPaymentAndCreateAppointment,
  updateAppointment,
  deleteAppointment,
  getAllAppointments,
} = require("../controllers/appointmentController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware, getAppointments);
router.get("/all", authMiddleware, getAllAppointments);
router.post("/create-order", authMiddleware, createOrder);
router.post("/verify-payment", authMiddleware, verifyPaymentAndCreateAppointment);
router.get("/:id", authMiddleware, getAppointmentById);
router.post("/", authMiddleware, createAppointment);
router.put("/:id", authMiddleware, updateAppointment);
router.delete("/:id", authMiddleware, deleteAppointment);

module.exports = router;

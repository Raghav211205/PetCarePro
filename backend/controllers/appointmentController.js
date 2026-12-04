const Appointment = require("../models/Appointment");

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
        res.status(500).json({ message: "Server error fetching all appointments" });
    }
    }

module.exports = {
    getAppointments,
    getAppointmentById,
    createAppointment,
    updateAppointment,
    deleteAppointment,
    getAllAppointments,
};

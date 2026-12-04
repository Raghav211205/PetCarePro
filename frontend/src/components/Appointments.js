import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAppointments = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/");
        return;
      }

      const response = await fetch("https://petcarepro-backend.onrender.com/api/appointments", {
        headers: {
          Authorization: token,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setAppointments(data);
      } else {
        navigate("/");
      }
    };

    fetchAppointments();
  }, [navigate]);

  return (
    <div className="container mt-5">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Appointments</h2>
        <Link to="/appointments/new" className="btn btn-primary">
          Add Appointment
        </Link>
      </div>
      <table className="table table-striped">
        <thead>
          <tr>
            <th>Pet</th>
            <th>Date</th>
            <th>Reason</th>
          </tr>
        </thead>
        <tbody>
          {appointments.map((appointment) => (
            <tr key={appointment._id}>
              <td>{appointment.pet?.name}</td>
              <td>{new Date(appointment.date).toLocaleDateString()}</td>
              <td>{appointment.reason}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Appointments;

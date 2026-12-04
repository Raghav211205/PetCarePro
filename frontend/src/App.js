import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Navigation from './components/Navigation';
import Login from './components/Login';
import Register from './components/Register';
import Appointments from './components/Appointments';
import AddAppointment from './components/AddAppointment';
import Pets from './components/Pets';
import AddPet from './components/AddPet';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Navigation />
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/appointments" element={<Appointments />} />
          <Route path="/appointments/new" element={<AddAppointment />} />
          <Route path="/pets" element={<Pets />} />
          <Route path="/pets/new" element={<AddPet />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

const Pets = () => {
  const [pets, setPets] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPets = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/");
        return;
      }

      const response = await fetch(`${process.env.REACT_APP_API_URL}/api/pets`, {
        headers: {
          Authorization: token,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setPets(data);
      } else {
        navigate("/");
      }
    };

    fetchPets();
  }, [navigate]);

  return (
    <div className="container mt-5">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Pets</h2>
        <Link to="/pets/new" className="btn btn-primary">
          Add Pet
        </Link>
      </div>
      <table className="table table-striped">
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Age</th>
            <th>Breed</th>
          </tr>
        </thead>
        <tbody>
          {pets.map((pet) => (
            <tr key={pet._id}>
              <td>{pet.name}</td>
              <td>{pet.type}</td>
              <td>{pet.age}</td>
              <td>{pet.breed}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Pets;

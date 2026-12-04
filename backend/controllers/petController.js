const Pet = require("../models/Pet");

const getPets = async (req, res) => {
  const pets = await Pet.find({ owner: req.user.id });
  res.json(pets);
};

const getPetById = async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  res.json(pet);
};

const createPet = async (req, res) => {
  const { name, type, age, breed } = req.body;
  // The owner is automatically set to the id of the logged in user
  const pet = await Pet.create({
    name,
    type,
    age,
    breed,
    owner: req.user.id,
  });
  res.json(pet);
};

const updatePet = async (req, res) => {
  const { name, type, age, breed } = req.body;
  const pet = await Pet.findByIdAndUpdate(
    req.params.id,
    { name, type, age, breed },
    { new: true }
  );
  res.json(pet);
};

const deletePet = async (req, res) => {
  await Pet.findByIdAndDelete(req.params.id);
  res.json({ msg: "Pet removed" });
};

const getAllPets = async (req, res) => {
    try {
        const pets = await Pet.find();
        res.json(pets);
    } catch (error) {
        console.error("Error fetching all pets:", error);
        res.status(500).json({ message: "Server error fetching all pets" });
    }
    }

module.exports = {
  getPets,
  getPetById,
  createPet,
  updatePet,
  deletePet,
  getAllPets,
};

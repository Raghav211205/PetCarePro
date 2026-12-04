const express = require("express");
const router = express.Router();
const {
  getPets,
  getPetById,
  createPet,
  updatePet,
  deletePet,
  getAllPets,
} = require("../controllers/petController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware, getPets);
router.get("/all", authMiddleware, getAllPets);
router.get("/:id", authMiddleware, getPetById);
router.post("/", authMiddleware, createPet);
router.put("/:id", authMiddleware, updatePet);
router.delete("/:id", authMiddleware, deletePet);

module.exports = router;

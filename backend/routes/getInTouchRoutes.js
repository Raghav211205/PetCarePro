const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const {
  createGetInTouch,
  getGetInTouch,
  deleteGetInTouch,
} = require("../controllers/getInTouchController");

router.post("/", createGetInTouch);
router.get("/", auth, getGetInTouch);
router.delete("/:id", auth, deleteGetInTouch);

module.exports = router;

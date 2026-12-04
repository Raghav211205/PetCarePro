const GetInTouch = require("../models/GetInTouch");

const createGetInTouch = async (req, res) => {
  const { name, email, service, message } = req.body;

  const getInTouch = await GetInTouch.create({
    name,
    email,
    service,
    message,
  });

  res.json(getInTouch);
};

const getGetInTouch = async (req, res) => {
  const getInTouch = await GetInTouch.find();
  res.json(getInTouch);
};

const deleteGetInTouch = async (req, res) => {
    await GetInTouch.findByIdAndDelete(req.params.id);
    res.json({ msg: "Message removed" });
};

module.exports = {
  createGetInTouch,
  getGetInTouch,
  deleteGetInTouch,
};

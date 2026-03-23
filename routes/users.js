const express = require('express');
const router = express.Router();
const User = require('../models/User');

// 1. CRUD
// Create
router.post('/', async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.status(201).send(user);
  } catch (err) { res.status(400).send(err); }
});

// Get All (Chỉ lấy những user chưa bị xóa mềm)
router.get('/', async (req, res) => {
  const users = await User.find({ isDeleted: false }).populate('role');
  res.send(users);
});

// Get by ID
router.get('/:id', async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, isDeleted: false }).populate('role');
  if (!user) return res.status(404).send("User not found or deleted");
  res.send(user);
});

// Update
router.put('/:id', async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.send(user);
});

// Xóa mềm (Soft Delete)
router.delete('/:id', async (req, res) => {
  await User.findByIdAndUpdate(req.params.id, { isDeleted: true });
  res.send({ message: "User soft-deleted successfully" });
});

// 2. Hàm Post /enable
router.post('/enable', async (req, res) => {
  const { email, username } = req.body;
  const user = await User.findOneAndUpdate(
    { email, username, isDeleted: false },
    { status: true },
    { new: true }
  );
  if (!user) return res.status(404).send("Thông tin không chính xác hoặc user đã bị xóa");
  res.send({ message: "Enabled", user });
});

// 3. Hàm Post /disable
router.post('/disable', async (req, res) => {
  const { email, username } = req.body;
  const user = await User.findOneAndUpdate(
    { email, username, isDeleted: false },
    { status: false },
    { new: true }
  );
  if (!user) return res.status(404).send("Thông tin không chính xác hoặc user đã bị xóa");
  res.send({ message: "Disabled", user });
});

module.exports = router;
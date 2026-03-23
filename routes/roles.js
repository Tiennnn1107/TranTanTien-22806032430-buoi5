const express = require('express');
const router = express.Router();
const Role = require('../models/Role');

// Create
router.post('/', async (req, res) => {
  try {
    const role = new Role(req.body);
    await role.save();
    res.status(201).send(role);
  } catch (err) { res.status(400).send(err); }
});

// Get All
router.get('/', async (req, res) => {
  const roles = await Role.find();
  res.send(roles);
});

// Get by ID
router.get('/:id', async (req, res) => {
  const role = await Role.findById(req.params.id);
  if (!role) return res.status(404).send("Not found");
  res.send(role);
});

// Update
router.put('/:id', async (req, res) => {
  const role = await Role.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.send(role);
});

// Delete (Xóa cứng cho Role vì đề bài không yêu cầu xóa mềm cụ thể cho Role)
router.delete('/:id', async (req, res) => {
  await Role.findByIdAndDelete(req.params.id);
  res.send({ message: "Deleted" });
});

module.exports = router;
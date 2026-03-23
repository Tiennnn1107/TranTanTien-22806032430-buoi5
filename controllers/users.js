const User = require('../models/User');
const { validationResult } = require('express-validator');

// GET /users - Lấy tất cả user (có thể thêm query filter sau)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password') // không trả về password
      .populate('role', 'name description');

    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// GET /users/:id - Lấy 1 user theo ID
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('role', 'name description');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// DELETE /users/:id - Xóa mềm (chuyển status thành false + có thể thêm deletedAt)
exports.softDeleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng'
      });
    }

    if (!user.status) {
      return res.status(400).json({
        success: false,
        message: 'Người dùng đã bị vô hiệu hóa trước đó'
      });
    }

    user.status = false;
    await user.save();

    res.json({
      success: true,
      message: 'Đã vô hiệu hóa người dùng thành công',
      data: { id: user._id, status: user.status }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// POST /users/enable
// Body: { email, username }
exports.enableUser = async (req, res) => {
  try {
    const { email, username } = req.body;

    if (!email || !username) {
      return res.status(400).json({
        success: false,
        message: 'Cần cung cấp cả email và username'
      });
    }

    const user = await User.findOne({ email, username });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng với thông tin này'
      });
    }

    if (user.status) {
      return res.status(400).json({
        success: false,
        message: 'Người dùng đã được kích hoạt'
      });
    }

    user.status = true;
    await user.save();

    res.json({
      success: true,
      message: 'Đã kích hoạt người dùng thành công',
      data: { id: user._id, email: user.email, username: user.username, status: true }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// POST /users/disable
// Body: { email, username }
exports.disableUser = async (req, res) => {
  try {
    const { email, username } = req.body;

    if (!email || !username) {
      return res.status(400).json({
        success: false,
        message: 'Cần cung cấp cả email và username'
      });
    }

    const user = await User.findOne({ email, username });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng với thông tin này'
      });
    }

    if (!user.status) {
      return res.status(400).json({
        success: false,
        message: 'Người dùng đã bị vô hiệu hóa'
      });
    }

    user.status = false;
    await user.save();

    res.json({
      success: true,
      message: 'Đã vô hiệu hóa người dùng thành công',
      data: { id: user._id, email: user.email, username: user.username, status: false }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};
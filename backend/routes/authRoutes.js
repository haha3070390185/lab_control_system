const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { Admin } = require('../models');
const { authenticateToken } = require('../middleware/auth');

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: '用户名和密码不能为空' });
    }

    const admin = await Admin.findOne({ where: { username } });

    if (!admin) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    const isValidPassword = await admin.validatePassword(password);

    if (!isValidPassword) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    const token = jwt.sign(
      { id: admin.id, username: admin.username, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: '登录成功',
      token,
      admin: {
        id: admin.id,
        username: admin.username,
        realName: admin.realName,
        role: admin.role
      }
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/profile', authenticateToken, async (req, res) => {
  try {
    res.json({
      admin: {
        id: req.admin.id,
        username: req.admin.username,
        realName: req.admin.realName,
        role: req.admin.role
      }
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.post('/register', authenticateToken, async (req, res) => {
  try {
    if (req.admin.role !== 'super_admin') {
      return res.status(403).json({ message: '只有超级管理员可以注册新管理员' });
    }

    const { username, password, realName, role } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: '用户名和密码不能为空' });
    }

    const existingAdmin = await Admin.findOne({ where: { username } });
    if (existingAdmin) {
      return res.status(400).json({ message: '用户名已存在' });
    }

    const admin = await Admin.create({
      username,
      password,
      realName,
      role: role || 'admin'
    });

    res.status(201).json({
      message: '管理员创建成功',
      admin: {
        id: admin.id,
        username: admin.username,
        realName: admin.realName,
        role: admin.role
      }
    });
  } catch (error) {
    console.error('注册管理员错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.put('/password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: '当前密码和新密码不能为空' });
    }

    const isValidPassword = await req.admin.validatePassword(currentPassword);
    if (!isValidPassword) {
      return res.status(400).json({ message: '当前密码错误' });
    }

    req.admin.password = newPassword;
    await req.admin.save();

    res.json({ message: '密码修改成功' });
  } catch (error) {
    console.error('修改密码错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;

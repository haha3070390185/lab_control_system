const express = require('express');
const router = express.Router();
const { Equipment, BorrowRecord } = require('../models');
const { authenticateToken } = require('../middleware/auth');
const { Op } = require('sequelize');

router.get('/', async (req, res) => {
  try {
    const { category, status, search } = req.query;
    let where = {};

    if (category) {
      where.category = category;
    }

    if (status) {
      where.status = status;
    }

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    const equipment = await Equipment.findAll({
      where,
      order: [['createdAt', 'DESC']]
    });

    res.json(equipment);
  } catch (error) {
    console.error('获取器材列表错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const equipment = await Equipment.findByPk(req.params.id);

    if (!equipment) {
      return res.status(404).json({ message: '器材不存在' });
    }

    res.json(equipment);
  } catch (error) {
    console.error('获取器材详情错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, category, totalQuantity, description, status } = req.body;

    if (!name) {
      return res.status(400).json({ message: '器材名称不能为空' });
    }

    const equipment = await Equipment.create({
      name,
      category,
      totalQuantity: totalQuantity || 1,
      availableQuantity: totalQuantity || 1,
      description,
      status: status || 'available'
    });

    res.status(201).json(equipment);
  } catch (error) {
    console.error('创建器材错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const equipment = await Equipment.findByPk(req.params.id);

    if (!equipment) {
      return res.status(404).json({ message: '器材不存在' });
    }

    const { name, category, totalQuantity, availableQuantity, description, status } = req.body;

    await equipment.update({
      name: name || equipment.name,
      category: category !== undefined ? category : equipment.category,
      totalQuantity: totalQuantity !== undefined ? totalQuantity : equipment.totalQuantity,
      availableQuantity: availableQuantity !== undefined ? availableQuantity : equipment.availableQuantity,
      description: description !== undefined ? description : equipment.description,
      status: status || equipment.status
    });

    res.json(equipment);
  } catch (error) {
    console.error('更新器材错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const equipment = await Equipment.findByPk(req.params.id);

    if (!equipment) {
      return res.status(404).json({ message: '器材不存在' });
    }

    const borrowRecords = await BorrowRecord.count({
      where: { equipmentId: equipment.id, status: 'borrowed' }
    });

    if (borrowRecords > 0) {
      return res.status(400).json({ message: '该器材有未归还的借出记录，无法删除' });
    }

    await equipment.destroy();
    res.json({ message: '器材删除成功' });
  } catch (error) {
    console.error('删除器材错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;

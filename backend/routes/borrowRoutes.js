const express = require('express');
const router = express.Router();
const { BorrowRecord, Equipment } = require('../models');
const { authenticateToken } = require('../middleware/auth');
const { Op } = require('sequelize');

router.get('/', async (req, res) => {
  try {
    const { status, equipmentId, search, page = 1, limit = 20 } = req.query;
    let where = {};

    if (status) {
      where.status = status;
    }

    if (equipmentId) {
      where.equipmentId = equipmentId;
    }

    if (search) {
      where[Op.or] = [
        { borrowerName: { [Op.like]: `%${search}%` } },
        { borrowerId: { [Op.like]: `%${search}%` } }
      ];
    }

    const offset = (page - 1) * limit;

    const { count, rows: records } = await BorrowRecord.findAndCountAll({
      where,
      include: [
        {
          model: Equipment,
          as: 'equipment',
          attributes: ['id', 'name', 'category']
        }
      ],
      order: [['borrowTime', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      records,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        totalPages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('获取借出记录错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const record = await BorrowRecord.findByPk(req.params.id, {
      include: [
        {
          model: Equipment,
          as: 'equipment'
        }
      ]
    });

    if (!record) {
      return res.status(404).json({ message: '借出记录不存在' });
    }

    res.json(record);
  } catch (error) {
    console.error('获取借出记录详情错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { equipmentId, borrowerName, borrowerId, quantity, expectedReturnTime, remarks } = req.body;

    if (!equipmentId || !borrowerName) {
      return res.status(400).json({ message: '器材ID和借用人姓名不能为空' });
    }

    const equipment = await Equipment.findByPk(equipmentId);

    if (!equipment) {
      return res.status(404).json({ message: '器材不存在' });
    }

    if (equipment.status !== 'available') {
      return res.status(400).json({ message: '该器材当前不可借用' });
    }

    const borrowQuantity = quantity || 1;

    if (equipment.availableQuantity < borrowQuantity) {
      return res.status(400).json({ 
        message: `器材数量不足，当前可用数量: ${equipment.availableQuantity}` 
      });
    }

    const record = await BorrowRecord.create({
      equipmentId,
      borrowerName,
      borrowerId,
      quantity: borrowQuantity,
      expectedReturnTime: expectedReturnTime || null,
      remarks
    });

    equipment.availableQuantity -= borrowQuantity;
    await equipment.save();

    const newRecord = await BorrowRecord.findByPk(record.id, {
      include: [
        {
          model: Equipment,
          as: 'equipment'
        }
      ]
    });

    res.status(201).json(newRecord);
  } catch (error) {
    console.error('创建借出记录错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.put('/:id/return', authenticateToken, async (req, res) => {
  try {
    const record = await BorrowRecord.findByPk(req.params.id);

    if (!record) {
      return res.status(404).json({ message: '借出记录不存在' });
    }

    if (record.status === 'returned') {
      return res.status(400).json({ message: '该记录已归还' });
    }

    const equipment = await Equipment.findByPk(record.equipmentId);

    record.status = 'returned';
    record.actualReturnTime = new Date();
    await record.save();

    if (equipment) {
      equipment.availableQuantity += record.quantity;
      await equipment.save();
    }

    const updatedRecord = await BorrowRecord.findByPk(record.id, {
      include: [
        {
          model: Equipment,
          as: 'equipment'
        }
      ]
    });

    res.json(updatedRecord);
  } catch (error) {
    console.error('归还器材错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const record = await BorrowRecord.findByPk(req.params.id);

    if (!record) {
      return res.status(404).json({ message: '借出记录不存在' });
    }

    const { borrowerName, borrowerId, expectedReturnTime, remarks } = req.body;

    await record.update({
      borrowerName: borrowerName || record.borrowerName,
      borrowerId: borrowerId !== undefined ? borrowerId : record.borrowerId,
      expectedReturnTime: expectedReturnTime !== undefined ? expectedReturnTime : record.expectedReturnTime,
      remarks: remarks !== undefined ? remarks : record.remarks
    });

    const updatedRecord = await BorrowRecord.findByPk(record.id, {
      include: [
        {
          model: Equipment,
          as: 'equipment'
        }
      ]
    });

    res.json(updatedRecord);
  } catch (error) {
    console.error('更新借出记录错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;

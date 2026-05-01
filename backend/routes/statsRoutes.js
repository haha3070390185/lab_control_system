const express = require('express');
const router = express.Router();
const { Equipment, BorrowRecord, Admin } = require('../models');
const { authenticateToken } = require('../middleware/auth');
const { Op, fn, col, literal } = require('sequelize');

router.get('/overview', async (req, res) => {
  try {
    const totalEquipment = await Equipment.count();
    const totalAvailable = await Equipment.sum('availableQuantity');
    const totalQuantity = await Equipment.sum('totalQuantity');
    
    const borrowedRecords = await BorrowRecord.count({
      where: { status: 'borrowed' }
    });

    const overdueRecords = await BorrowRecord.count({
      where: {
        status: 'borrowed',
        expectedReturnTime: {
          [Op.lt]: new Date()
        }
      }
    });

    res.json({
      totalEquipment,
      totalQuantity,
      totalAvailable,
      borrowedRecords,
      overdueRecords
    });
  } catch (error) {
    console.error('获取概览统计错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/equipment-status', async (req, res) => {
  try {
    const statusCounts = await Equipment.findAll({
      attributes: [
        'status',
        [fn('COUNT', col('id')), 'count']
      ],
      group: ['status']
    });

    const categoryCounts = await Equipment.findAll({
      attributes: [
        'category',
        [fn('COUNT', col('id')), 'count'],
        [fn('SUM', col('totalQuantity')), 'totalQuantity'],
        [fn('SUM', col('availableQuantity')), 'availableQuantity']
      ],
      group: ['category']
    });

    res.json({
      statusCounts,
      categoryCounts
    });
  } catch (error) {
    console.error('获取器材状态统计错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/borrow-trend', async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const borrowTrend = await BorrowRecord.findAll({
      attributes: [
        [literal('DATE(borrowTime)'), 'date'],
        [fn('COUNT', col('id')), 'count']
      ],
      where: {
        borrowTime: {
          [Op.gte]: startDate
        }
      },
      group: [literal('DATE(borrowTime)')],
      order: [literal('DATE(borrowTime)')]
    });

    const returnTrend = await BorrowRecord.findAll({
      attributes: [
        [literal('DATE(actualReturnTime)'), 'date'],
        [fn('COUNT', col('id')), 'count']
      ],
      where: {
        actualReturnTime: {
          [Op.gte]: startDate
        },
        status: 'returned'
      },
      group: [literal('DATE(actualReturnTime)')],
      order: [literal('DATE(actualReturnTime)')]
    });

    res.json({
      borrowTrend,
      returnTrend
    });
  } catch (error) {
    console.error('获取借出趋势错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/overdue', async (req, res) => {
  try {
    const overdueRecords = await BorrowRecord.findAll({
      where: {
        status: 'borrowed',
        expectedReturnTime: {
          [Op.lt]: new Date()
        }
      },
      include: [
        {
          model: Equipment,
          as: 'equipment'
        }
      ],
      order: [['expectedReturnTime', 'ASC']]
    });

    res.json(overdueRecords);
  } catch (error) {
    console.error('获取逾期记录错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/dashboard', async (req, res) => {
  try {
    const overview = await router.get('/overview');
    const equipmentStatus = await router.get('/equipment-status');
    const overdue = await router.get('/overdue');

    const recentBorrows = await BorrowRecord.findAll({
      where: { status: 'borrowed' },
      include: [
        {
          model: Equipment,
          as: 'equipment'
        }
      ],
      order: [['borrowTime', 'DESC']],
      limit: 10
    });

    const totalEquipment = await Equipment.count();
    const totalAvailable = await Equipment.sum('availableQuantity');
    const totalQuantity = await Equipment.sum('totalQuantity');
    
    const borrowedRecords = await BorrowRecord.count({
      where: { status: 'borrowed' }
    });

    const overdueRecords = await BorrowRecord.count({
      where: {
        status: 'borrowed',
        expectedReturnTime: {
          [Op.lt]: new Date()
        }
      }
    });

    const statusCounts = await Equipment.findAll({
      attributes: [
        'status',
        [fn('COUNT', col('id')), 'count']
      ],
      group: ['status']
    });

    const overdueRecordsList = await BorrowRecord.findAll({
      where: {
        status: 'borrowed',
        expectedReturnTime: {
          [Op.lt]: new Date()
        }
      },
      include: [
        {
          model: Equipment,
          as: 'equipment'
        }
      ],
      order: [['expectedReturnTime', 'ASC']]
    });

    res.json({
      overview: {
        totalEquipment,
        totalQuantity,
        totalAvailable,
        borrowedRecords,
        overdueRecords
      },
      statusCounts,
      recentBorrows,
      overdueRecords: overdueRecordsList
    });
  } catch (error) {
    console.error('获取看板数据错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;

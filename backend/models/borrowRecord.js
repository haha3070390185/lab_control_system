module.exports = (sequelize, DataTypes) => {
  const BorrowRecord = sequelize.define('BorrowRecord', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    equipmentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '器材ID'
    },
    borrowerName: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: '借用人姓名'
    },
    borrowerId: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: '借用人学号/工号'
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      comment: '借出数量'
    },
    borrowTime: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      comment: '借出时间'
    },
    expectedReturnTime: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: '预计归还时间'
    },
    actualReturnTime: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: '实际归还时间'
    },
    status: {
      type: DataTypes.ENUM('borrowed', 'returned', 'overdue'),
      defaultValue: 'borrowed',
      comment: '借出状态'
    },
    remarks: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '备注'
    }
  }, {
    tableName: 'borrow_records',
    timestamps: true,
    comment: '借出记录表'
  });

  return BorrowRecord;
};

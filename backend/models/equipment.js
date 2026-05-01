module.exports = (sequelize, DataTypes) => {
  const Equipment = sequelize.define('Equipment', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: '器材名称'
    },
    category: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: '器材分类'
    },
    totalQuantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      comment: '总数量'
    },
    availableQuantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      comment: '可用数量'
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '器材描述'
    },
    status: {
      type: DataTypes.ENUM('available', 'maintenance', 'unavailable'),
      defaultValue: 'available',
      comment: '器材状态'
    }
  }, {
    tableName: 'equipment',
    timestamps: true,
    comment: '器材表'
  });

  return Equipment;
};

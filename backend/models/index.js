const Sequelize = require('sequelize');
const env = process.env.NODE_ENV || 'development';
const config = require('../config/database')[env];

const sequelize = new Sequelize(config.database, config.username, config.password, config);

const db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.Equipment = require('./equipment')(sequelize, Sequelize);
db.BorrowRecord = require('./borrowRecord')(sequelize, Sequelize);
db.Admin = require('./admin')(sequelize, Sequelize);

db.Equipment.hasMany(db.BorrowRecord, { foreignKey: 'equipmentId', as: 'borrowRecords' });
db.BorrowRecord.belongsTo(db.Equipment, { foreignKey: 'equipmentId', as: 'equipment' });

module.exports = db;

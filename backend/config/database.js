module.exports = {
  development: {
    dialect: 'sqlite',
    storage: './database/lab_control.db',
    logging: false
  },
  production: {
    dialect: 'sqlite',
    storage: './database/lab_control.db',
    logging: false
  }
};

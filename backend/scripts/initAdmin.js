const { Admin } = require('../models');

const initAdmin = async () => {
  try {
    const existingAdmin = await Admin.findOne({ where: { username: 'admin' } });
    
    if (existingAdmin) {
      console.log('默认管理员账户已存在');
      return;
    }

    const admin = await Admin.create({
      username: 'admin',
      password: 'admin123',
      realName: '系统管理员',
      role: 'super_admin'
    });

    console.log('默认管理员账户创建成功:');
    console.log('用户名: admin');
    console.log('密码: admin123');
    console.log('角色: 超级管理员');
    
    process.exit(0);
  } catch (error) {
    console.error('初始化管理员账户失败:', error);
    process.exit(1);
  }
};

initAdmin();

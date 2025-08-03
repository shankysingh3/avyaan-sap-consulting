const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME || 'avyaan_business',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    define: {
      timestamps: true,
      underscored: true,
      freezeTableName: true,
    },
  }
);

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.User = require('./User')(sequelize, Sequelize);
db.Client = require('./Client')(sequelize, Sequelize);
db.Project = require('./Project')(sequelize, Sequelize);
db.Timesheet = require('./Timesheet')(sequelize, Sequelize);
db.Invoice = require('./Invoice')(sequelize, Sequelize);
db.InvoiceItem = require('./InvoiceItem')(sequelize, Sequelize);
db.Expense = require('./Expense')(sequelize, Sequelize);
db.VATReturn = require('./VATReturn')(sequelize, Sequelize);
db.Setting = require('./Setting')(sequelize, Sequelize);

db.Client.hasMany(db.Project, { foreignKey: 'client_id', as: 'projects' });
db.Project.belongsTo(db.Client, { foreignKey: 'client_id', as: 'client' });

db.Project.hasMany(db.Timesheet, { foreignKey: 'project_id', as: 'timesheets' });
db.Timesheet.belongsTo(db.Project, { foreignKey: 'project_id', as: 'project' });

db.Project.hasMany(db.Expense, { foreignKey: 'project_id', as: 'expenses' });
db.Expense.belongsTo(db.Project, { foreignKey: 'project_id', as: 'project' });

db.Client.hasMany(db.Invoice, { foreignKey: 'client_id', as: 'invoices' });
db.Invoice.belongsTo(db.Client, { foreignKey: 'client_id', as: 'client' });

db.Project.hasMany(db.Invoice, { foreignKey: 'project_id', as: 'invoices' });
db.Invoice.belongsTo(db.Project, { foreignKey: 'project_id', as: 'project' });

db.Invoice.hasMany(db.InvoiceItem, { foreignKey: 'invoice_id', as: 'items' });
db.InvoiceItem.belongsTo(db.Invoice, { foreignKey: 'invoice_id', as: 'invoice' });

db.Timesheet.hasMany(db.InvoiceItem, { foreignKey: 'timesheet_id', as: 'invoice_items' });
db.InvoiceItem.belongsTo(db.Timesheet, { foreignKey: 'timesheet_id', as: 'timesheet' });

module.exports = db;
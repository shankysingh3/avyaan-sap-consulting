module.exports = (sequelize, DataTypes) => {
  const InvoiceItem = sequelize.define('InvoiceItem', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    invoice_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'invoices',
        key: 'id',
      },
    },
    timesheet_id: {
      type: DataTypes.UUID,
      references: {
        model: 'timesheets',
        key: 'id',
      },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    quantity: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 1,
    },
    unit: {
      type: DataTypes.STRING,
      defaultValue: 'hours',
    },
    rate: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    item_type: {
      type: DataTypes.ENUM('time', 'expense', 'product', 'service'),
      defaultValue: 'time',
    },
    date_performed: {
      type: DataTypes.DATEONLY,
    },
    work_type: {
      type: DataTypes.STRING,
    },
    location_type: {
      type: DataTypes.ENUM('remote', 'onsite', 'travel'),
    },
    sort_order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  }, {
    tableName: 'invoice_items',
    indexes: [
      {
        fields: ['invoice_id'],
      },
      {
        fields: ['timesheet_id'],
      },
      {
        fields: ['item_type'],
      },
    ],
    hooks: {
      beforeSave: (item) => {
        item.amount = (parseFloat(item.quantity) * parseFloat(item.rate)).toFixed(2);
      },
    },
  });

  return InvoiceItem;
};
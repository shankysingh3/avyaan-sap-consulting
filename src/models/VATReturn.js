module.exports = (sequelize, DataTypes) => {
  const VATReturn = sequelize.define('VATReturn', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    period_year: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    period_quarter: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
        max: 4,
      },
    },
    period_start: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    period_end: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    total_sales_excl_vat: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
    },
    total_sales_vat: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
    },
    total_purchases_excl_vat: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
    },
    total_purchases_vat: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
    },
    vat_due: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
    },
    vat_reclaim: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
    },
    net_vat_due: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
    },
    status: {
      type: DataTypes.ENUM('draft', 'calculated', 'submitted', 'accepted', 'rejected'),
      defaultValue: 'draft',
    },
    sbr_xml_path: {
      type: DataTypes.STRING,
    },
    submission_date: {
      type: DataTypes.DATE,
    },
    submission_reference: {
      type: DataTypes.STRING,
    },
    due_date: {
      type: DataTypes.DATEONLY,
    },
    payment_date: {
      type: DataTypes.DATEONLY,
    },
    notes: {
      type: DataTypes.TEXT,
    },
    kor_scheme_applied: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  }, {
    tableName: 'vat_returns',
    indexes: [
      {
        unique: true,
        fields: ['period_year', 'period_quarter'],
      },
      {
        fields: ['status'],
      },
      {
        fields: ['due_date'],
      },
    ],
    hooks: {
      beforeSave: (vatReturn) => {
        vatReturn.net_vat_due = (parseFloat(vatReturn.vat_due) - parseFloat(vatReturn.vat_reclaim)).toFixed(2);
      },
    },
  });

  return VATReturn;
};
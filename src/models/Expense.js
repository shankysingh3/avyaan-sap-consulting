module.exports = (sequelize, DataTypes) => {
  const Expense = sequelize.define('Expense', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    project_id: {
      type: DataTypes.UUID,
      references: {
        model: 'projects',
        key: 'id',
      },
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    category: {
      type: DataTypes.ENUM(
        'office_supplies',
        'software',
        'hardware',
        'travel',
        'meals',
        'accommodation',
        'training',
        'marketing',
        'utilities',
        'insurance',
        'legal',
        'accounting',
        'other'
      ),
      allowNull: false,
    },
    vendor: {
      type: DataTypes.STRING,
    },
    vendor_invoice_number: {
      type: DataTypes.STRING,
    },
    amount_excl_vat: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    vat_rate: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 21.00,
    },
    vat_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    total_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    currency: {
      type: DataTypes.STRING,
      defaultValue: 'EUR',
    },
    payment_method: {
      type: DataTypes.ENUM('bank_transfer', 'credit_card', 'cash', 'ideal'),
      defaultValue: 'bank_transfer',
    },
    billable: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    invoiced: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    tax_deductible: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    receipt_path: {
      type: DataTypes.STRING,
    },
    notes: {
      type: DataTypes.TEXT,
    },
    bank_transaction_id: {
      type: DataTypes.STRING,
    },
    reconciled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  }, {
    tableName: 'expenses',
    indexes: [
      {
        fields: ['project_id'],
      },
      {
        fields: ['date'],
      },
      {
        fields: ['category'],
      },
      {
        fields: ['billable'],
      },
      {
        fields: ['tax_deductible'],
      },
    ],
    hooks: {
      beforeSave: (expense) => {
        expense.vat_amount = (parseFloat(expense.amount_excl_vat) * parseFloat(expense.vat_rate) / 100).toFixed(2);
        expense.total_amount = (parseFloat(expense.amount_excl_vat) + parseFloat(expense.vat_amount)).toFixed(2);
      },
    },
  });

  return Expense;
};
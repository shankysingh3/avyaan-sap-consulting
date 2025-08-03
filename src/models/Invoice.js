module.exports = (sequelize, DataTypes) => {
  const Invoice = sequelize.define('Invoice', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    invoice_number: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    client_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'clients',
        key: 'id',
      },
    },
    project_id: {
      type: DataTypes.UUID,
      references: {
        model: 'projects',
        key: 'id',
      },
    },
    invoice_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    due_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    period_start: {
      type: DataTypes.DATEONLY,
    },
    period_end: {
      type: DataTypes.DATEONLY,
    },
    subtotal: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    vat_rate: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 21.00,
    },
    vat_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    total_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    currency: {
      type: DataTypes.STRING,
      defaultValue: 'EUR',
    },
    status: {
      type: DataTypes.ENUM('draft', 'sent', 'paid', 'overdue', 'cancelled'),
      defaultValue: 'draft',
    },
    payment_method: {
      type: DataTypes.ENUM('bank_transfer', 'ideal', 'paypal', 'cash'),
      defaultValue: 'bank_transfer',
    },
    payment_date: {
      type: DataTypes.DATEONLY,
    },
    payment_reference: {
      type: DataTypes.STRING,
    },
    notes: {
      type: DataTypes.TEXT,
    },
    internal_notes: {
      type: DataTypes.TEXT,
    },
    terms_conditions: {
      type: DataTypes.TEXT,
    },
    sent_at: {
      type: DataTypes.DATE,
    },
    sent_to: {
      type: DataTypes.STRING,
    },
    pdf_path: {
      type: DataTypes.STRING,
    },
    language: {
      type: DataTypes.ENUM('en', 'nl'),
      defaultValue: 'en',
    },
    reminder_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    last_reminder_sent: {
      type: DataTypes.DATE,
    },
  }, {
    tableName: 'invoices',
    indexes: [
      {
        unique: true,
        fields: ['invoice_number'],
      },
      {
        fields: ['client_id'],
      },
      {
        fields: ['project_id'],
      },
      {
        fields: ['status'],
      },
      {
        fields: ['invoice_date'],
      },
      {
        fields: ['due_date'],
      },
    ],
    hooks: {
      beforeSave: (invoice) => {
        invoice.vat_amount = (parseFloat(invoice.subtotal) * parseFloat(invoice.vat_rate) / 100).toFixed(2);
        invoice.total_amount = (parseFloat(invoice.subtotal) + parseFloat(invoice.vat_amount)).toFixed(2);
      },
    },
  });

  return Invoice;
};
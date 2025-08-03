module.exports = (sequelize, DataTypes) => {
  const Client = sequelize.define('Client', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    company_name: {
      type: DataTypes.STRING,
    },
    email: {
      type: DataTypes.STRING,
      validate: {
        isEmail: true,
      },
    },
    phone: {
      type: DataTypes.STRING,
    },
    address: {
      type: DataTypes.TEXT,
    },
    city: {
      type: DataTypes.STRING,
    },
    postal_code: {
      type: DataTypes.STRING,
    },
    country: {
      type: DataTypes.STRING,
      defaultValue: 'Netherlands',
    },
    vat_number: {
      type: DataTypes.STRING,
      validate: {
        isValidVATNumber(value) {
          if (value && !/^[A-Z]{2}[A-Z0-9]+$/.test(value)) {
            throw new Error('Invalid VAT number format');
          }
        },
      },
    },
    kvk_number: {
      type: DataTypes.STRING,
    },
    payment_terms: {
      type: DataTypes.INTEGER,
      defaultValue: 30,
      comment: 'Payment terms in days',
    },
    default_hourly_rate: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 85.00,
    },
    currency: {
      type: DataTypes.STRING,
      defaultValue: 'EUR',
    },
    notes: {
      type: DataTypes.TEXT,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    client_type: {
      type: DataTypes.ENUM('business', 'government', 'individual'),
      defaultValue: 'business',
    },
  }, {
    tableName: 'clients',
    indexes: [
      {
        fields: ['name'],
      },
      {
        fields: ['company_name'],
      },
      {
        fields: ['vat_number'],
      },
    ],
  });

  return Client;
};
module.exports = (sequelize, DataTypes) => {
  const Project = sequelize.define('Project', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    client_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'clients',
        key: 'id',
      },
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
    },
    project_type: {
      type: DataTypes.ENUM('hourly', 'fixed_price', 'retainer'),
      defaultValue: 'hourly',
    },
    status: {
      type: DataTypes.ENUM('planning', 'active', 'on_hold', 'completed', 'cancelled'),
      defaultValue: 'planning',
    },
    start_date: {
      type: DataTypes.DATEONLY,
    },
    end_date: {
      type: DataTypes.DATEONLY,
    },
    budget_hours: {
      type: DataTypes.DECIMAL(10, 2),
    },
    budget_amount: {
      type: DataTypes.DECIMAL(10, 2),
    },
    hourly_rate: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 85.00,
    },
    travel_rate: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 45.00,
    },
    remote_rate: {
      type: DataTypes.DECIMAL(10, 2),
    },
    onsite_rate: {
      type: DataTypes.DECIMAL(10, 2),
    },
    billing_cycle: {
      type: DataTypes.ENUM('weekly', 'bi_weekly', 'monthly', 'milestone', 'project_end'),
      defaultValue: 'monthly',
    },
    currency: {
      type: DataTypes.STRING,
      defaultValue: 'EUR',
    },
    vat_rate: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 21.00,
    },
    requires_approval: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    notes: {
      type: DataTypes.TEXT,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  }, {
    tableName: 'projects',
    indexes: [
      {
        fields: ['client_id'],
      },
      {
        fields: ['status'],
      },
      {
        fields: ['name'],
      },
    ],
  });

  return Project;
};
module.exports = (sequelize, DataTypes) => {
  const Timesheet = sequelize.define('Timesheet', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    project_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'projects',
        key: 'id',
      },
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    start_time: {
      type: DataTypes.TIME,
    },
    end_time: {
      type: DataTypes.TIME,
    },
    hours: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      validate: {
        min: 0,
        max: 24,
      },
    },
    task_description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    work_type: {
      type: DataTypes.ENUM('consulting', 'development', 'analysis', 'training', 'support', 'travel', 'meeting'),
      defaultValue: 'consulting',
    },
    location_type: {
      type: DataTypes.ENUM('remote', 'onsite', 'travel'),
      defaultValue: 'remote',
    },
    hourly_rate: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    billable: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    invoiced: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    approved: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    approved_by: {
      type: DataTypes.STRING,
    },
    approved_at: {
      type: DataTypes.DATE,
    },
    notes: {
      type: DataTypes.TEXT,
    },
  }, {
    tableName: 'timesheets',
    indexes: [
      {
        fields: ['project_id'],
      },
      {
        fields: ['date'],
      },
      {
        fields: ['billable'],
      },
      {
        fields: ['invoiced'],
      },
      {
        fields: ['approved'],
      },
    ],
    hooks: {
      beforeSave: (timesheet) => {
        timesheet.amount = (parseFloat(timesheet.hours) * parseFloat(timesheet.hourly_rate)).toFixed(2);
      },
    },
  });

  return Timesheet;
};
module.exports = (sequelize, DataTypes) => {
  const Setting = sequelize.define('Setting', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    key: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    value: {
      type: DataTypes.TEXT,
    },
    data_type: {
      type: DataTypes.ENUM('string', 'number', 'boolean', 'json'),
      defaultValue: 'string',
    },
    category: {
      type: DataTypes.STRING,
      defaultValue: 'general',
    },
    description: {
      type: DataTypes.TEXT,
    },
    is_system: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  }, {
    tableName: 'settings',
    indexes: [
      {
        unique: true,
        fields: ['key'],
      },
      {
        fields: ['category'],
      },
    ],
  });

  Setting.findByKey = async function(key) {
    const setting = await this.findOne({ where: { key } });
    if (!setting) return null;
    
    switch (setting.data_type) {
      case 'number':
        return parseFloat(setting.value);
      case 'boolean':
        return setting.value === 'true';
      case 'json':
        return JSON.parse(setting.value);
      default:
        return setting.value;
    }
  };

  Setting.setByKey = async function(key, value, dataType = 'string') {
    let stringValue;
    switch (dataType) {
      case 'json':
        stringValue = JSON.stringify(value);
        break;
      default:
        stringValue = value.toString();
    }

    const [setting] = await this.findOrCreate({
      where: { key },
      defaults: { key, value: stringValue, data_type: dataType }
    });

    if (setting.value !== stringValue) {
      setting.value = stringValue;
      setting.data_type = dataType;
      await setting.save();
    }

    return setting;
  };

  return Setting;
};
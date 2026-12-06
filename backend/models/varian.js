import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

export class Varian extends Model {}

Varian.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    nama: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
  },
  {
    sequelize,
    modelName: 'Varian',
    tableName: 'varian',
    underscored: true,
  },
)

export default Varian

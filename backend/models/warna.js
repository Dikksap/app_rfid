import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

export class Warna extends Model {}

Warna.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    nama: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
  },
  {
    sequelize,
    modelName: 'Warna',
    tableName: 'warna',
    underscored: true,
  },
)

export default Warna

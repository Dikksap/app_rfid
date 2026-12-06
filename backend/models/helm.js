import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

export const HELM_STATUS = ['terdaftar', 'finish_good', 'keluar']

export class Helm extends Model {}

Helm.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    epc: {
      type: DataTypes.STRING(64),
      allowNull: false,
      unique: true,
    },
    warnaId: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
    },
    varianId: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(...HELM_STATUS),
      allowNull: false,
      defaultValue: 'terdaftar',
    },
    registeredBy: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: true,
    },
    finishGoodAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    keluarAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'Helm',
    tableName: 'helm',
    underscored: true,
  },
)

export default Helm

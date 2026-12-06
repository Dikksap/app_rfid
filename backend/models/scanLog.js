import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

export const SCAN_MODES = ['registrasi', 'finish_good', 'muat']
export const SCAN_RESULTS = ['diterima', 'ditolak', 'diabaikan']

export class ScanLog extends Model {}

ScanLog.init(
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
    },
    mode: {
      type: DataTypes.ENUM(...SCAN_MODES),
      allowNull: false,
    },
    hasil: {
      type: DataTypes.ENUM(...SCAN_RESULTS),
      allowNull: false,
    },
    keterangan: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    helmId: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: true,
    },
    deviceId: {
      type: DataTypes.STRING(64),
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'ScanLog',
    tableName: 'scan_log',
    underscored: true,
    updatedAt: false,
  },
)

export default ScanLog

import { sequelize } from '../config/database.js'
import Helm, { HELM_STATUS } from './helm.js'
import ScanLog, { SCAN_MODES, SCAN_RESULTS } from './scanLog.js'
import User from './user.js'
import Varian from './varian.js'
import Warna from './warna.js'

Helm.belongsTo(Warna, { as: 'warna', foreignKey: 'warnaId' })
Warna.hasMany(Helm, { foreignKey: 'warnaId' })

Helm.belongsTo(Varian, { as: 'varian', foreignKey: 'varianId' })
Varian.hasMany(Helm, { foreignKey: 'varianId' })

Helm.belongsTo(User, { as: 'registrar', foreignKey: 'registeredBy' })

Helm.hasMany(ScanLog, { foreignKey: 'helmId' })
ScanLog.belongsTo(Helm, { as: 'helm', foreignKey: 'helmId' })

export { Helm, HELM_STATUS, SCAN_MODES, SCAN_RESULTS, ScanLog, sequelize, User, Varian, Warna }

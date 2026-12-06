import { DataTypes } from 'sequelize'

const id = {
  type: DataTypes.BIGINT.UNSIGNED,
  allowNull: false,
  autoIncrement: true,
  primaryKey: true,
}

const timestamps = {
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  updated_at: {
    type: DataTypes.DATE,
    allowNull: false,
  },
}

function masterTable(length) {
  return {
    id,
    nama: {
      type: DataTypes.STRING(length),
      allowNull: false,
      unique: true,
    },
    ...timestamps,
  }
}

export async function up({ context: queryInterface }) {
  await queryInterface.createTable('warna', masterTable(50))
  await queryInterface.createTable('varian', masterTable(100))

  await queryInterface.createTable('helm', {
    id,
    epc: {
      type: DataTypes.STRING(64),
      allowNull: false,
      unique: true,
    },
    warna_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'warna', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    varian_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model: 'varian', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    status: {
      type: DataTypes.ENUM('terdaftar', 'finish_good', 'keluar'),
      allowNull: false,
      defaultValue: 'terdaftar',
    },
    registered_by: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    finish_good_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    keluar_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    ...timestamps,
  })

  await queryInterface.addIndex('helm', ['status'])

  await queryInterface.createTable('scan_log', {
    id,
    epc: {
      type: DataTypes.STRING(64),
      allowNull: false,
    },
    mode: {
      type: DataTypes.ENUM('registrasi', 'finish_good', 'muat'),
      allowNull: false,
    },
    hasil: {
      type: DataTypes.ENUM('diterima', 'ditolak', 'diabaikan'),
      allowNull: false,
    },
    keterangan: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    helm_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'helm', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    device_id: {
      type: DataTypes.STRING(64),
      allowNull: true,
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  })

  await queryInterface.addIndex('scan_log', ['created_at'])
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('scan_log')
  await queryInterface.dropTable('helm')
  await queryInterface.dropTable('varian')
  await queryInterface.dropTable('warna')
}

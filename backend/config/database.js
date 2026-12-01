import 'dotenv/config'
import { Sequelize } from 'sequelize'

export const sequelize = new Sequelize(
  process.env.DB_NAME ?? 'app',
  process.env.DB_USER ?? 'app',
  process.env.DB_PASSWORD ?? '',
  {
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: Number(process.env.DB_PORT ?? 3306),
    dialect: 'mariadb',
    logging: process.env.DB_LOG === 'true' ? console.log : false,
    timezone: process.env.DB_TIMEZONE ?? '+00:00',
    define: {
      underscored: true,
      charset: 'utf8mb4',
      collate: 'utf8mb4_unicode_ci',
    },
    pool: {
      max: 10,
      min: 0,
      acquire: 30_000,
      idle: 10_000,
    },
  },
)

export async function connectDatabase({ retries = 15, delay = 2_000 } = {}) {
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      await sequelize.authenticate()
      console.log(
        `Terhubung ke database ${sequelize.config.database} di ${sequelize.config.host}:${sequelize.config.port}`,
      )
      return
    } catch (error) {
      if (attempt === retries) {
        throw error
      }

      console.warn(`Database belum siap (percobaan ${attempt}/${retries}): ${error.message}`)
      await new Promise((resolve) => setTimeout(resolve, delay))
    }
  }
}

export async function closeDatabase() {
  await sequelize.close()
}

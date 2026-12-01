import { Umzug, SequelizeStorage } from 'umzug'
import { closeDatabase, sequelize } from '../config/database.js'

const command = process.argv[2] ?? 'up'

const umzug = new Umzug({
  migrations: { glob: ['database/migrations/*.js', { cwd: process.cwd() }] },
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize }),
  logger: console,
})

const commands = {
  up: () => umzug.up(),
  down: () => umzug.down(),
  status: async () => {
    const executed = await umzug.executed()
    const pending = await umzug.pending()

    console.log('\nSudah dijalankan:')
    console.log(executed.length ? executed.map((item) => `  ✓ ${item.name}`).join('\n') : '  (belum ada)')
    console.log('\nBelum dijalankan:')
    console.log(pending.length ? pending.map((item) => `  • ${item.name}`).join('\n') : '  (belum ada)')
    console.log('')
  },
}

async function main() {
  const run = commands[command]

  if (!run) {
    console.error(`Perintah tidak dikenal: "${command}". Gunakan salah satu dari: ${Object.keys(commands).join(', ')}`)
    process.exitCode = 1
    return
  }

  await run()
}

main()
  .catch((error) => {
    console.error(`Migrasi gagal: ${error.message}`)
    process.exitCode = 1
  })
  .finally(() => closeDatabase())

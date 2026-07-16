const { Client, GatewayIntentBits, Partials } = require('discord.js');
const config = require('./config/config');
const { connectDatabase } = require('./database/connect');
const { loadCommands } = require('./handlers/commandHandler');
const { loadEvents } = require('./handlers/eventHandler');
const { loadComponents } = require('./handlers/componentHandler');

if (!config.token) {
  console.error('❌ DISCORD_TOKEN belum diisi di file .env. Lihat .env.example.');
  process.exit(1);
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages],
  partials: [Partials.Channel],
});

async function bootstrap() {
  await connectDatabase();
  loadCommands(client);
  loadComponents(client);
  loadEvents(client);
  await client.login(config.token);
}

bootstrap().catch((err) => {
  console.error('❌ [Bootstrap] Gagal menjalankan bot:', err);
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  console.error('❌ [UnhandledRejection]', err);
});

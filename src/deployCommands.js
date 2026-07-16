const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');
const config = require('./config/config');

async function deploy() {
  if (!config.token || !config.clientId) {
    console.error('❌ DISCORD_TOKEN atau CLIENT_ID belum diisi di .env');
    process.exit(1);
  }

  const commandsPath = path.join(__dirname, 'commands');
  const files = fs.readdirSync(commandsPath).filter((f) => f.endsWith('.js'));
  const commands = files.map((file) => require(path.join(commandsPath, file)).data.toJSON());

  const rest = new REST({ version: '10' }).setToken(config.token);

  try {
    if (config.guildId) {
      // Deploy ke 1 guild = update instan, cocok untuk development/testing
      await rest.put(Routes.applicationGuildCommands(config.clientId, config.guildId), { body: commands });
      console.log(`✅ ${commands.length} command berhasil didaftarkan ke guild ${config.guildId} (instan).`);
    } else {
      // Deploy global = update ke seluruh server, butuh waktu hingga 1 jam untuk muncul
      await rest.put(Routes.applicationCommands(config.clientId), { body: commands });
      console.log(`✅ ${commands.length} command berhasil didaftarkan secara global (bisa butuh ~1 jam untuk muncul).`);
    }
  } catch (err) {
    console.error('❌ Gagal deploy command:', err);
    process.exit(1);
  }
}

deploy();

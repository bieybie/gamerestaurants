const fs = require('fs');
const path = require('path');
const { Collection } = require('discord.js');

function loadCommands(client) {
  client.commands = new Collection();
  const commandsPath = path.join(__dirname, '..', 'commands');
  const files = fs.readdirSync(commandsPath).filter((f) => f.endsWith('.js'));

  for (const file of files) {
    const command = require(path.join(commandsPath, file));
    if (!command?.data || !command?.execute) {
      console.warn(`⚠️  [CommandHandler] File ${file} tidak valid (butuh 'data' & 'execute').`);
      continue;
    }
    client.commands.set(command.data.name, command);
    console.log(`✅ [CommandHandler] Command dimuat: /${command.data.name}`);
  }
}

module.exports = { loadCommands };

const fs = require('fs');
const path = require('path');

function loadFromDir(dirName) {
  const dirPath = path.join(__dirname, '..', 'components', dirName);
  if (!fs.existsSync(dirPath)) return [];
  const files = fs.readdirSync(dirPath).filter((f) => f.endsWith('.js'));
  const handlers = [];
  for (const file of files) {
    const handler = require(path.join(dirPath, file));
    if (!handler?.match || !handler?.execute) {
      console.warn(`⚠️  [ComponentHandler] File ${dirName}/${file} tidak valid.`);
      continue;
    }
    handlers.push(handler);
  }
  return handlers;
}

function loadComponents(client) {
  client.buttonHandlers = loadFromDir('buttons');
  client.selectHandlers = loadFromDir('selects');
  client.modalHandlers = loadFromDir('modals');
  console.log(
    `✅ [ComponentHandler] ${client.buttonHandlers.length} button, ${client.selectHandlers.length} select, ${client.modalHandlers.length} modal handler dimuat.`
  );
}

async function routeComponent(interaction, client) {
  let list;
  if (interaction.isButton()) list = client.buttonHandlers;
  else if (interaction.isAnySelectMenu()) list = client.selectHandlers;
  else if (interaction.isModalSubmit()) list = client.modalHandlers;
  else return false;

  const handler = list.find((h) => h.match(interaction.customId));
  if (!handler) return false;

  await handler.execute(interaction, client);
  return true;
}

module.exports = { loadComponents, routeComponent };

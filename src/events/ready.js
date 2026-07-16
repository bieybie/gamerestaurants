const { ActivityType } = require('discord.js');

module.exports = {
  name: 'ready',
  once: true,
  execute(client) {
    console.log(`🎮 [Bot] Login sebagai ${client.user.tag}`);
    client.user.setPresence({
      activities: [{ name: 'Restaurant Tycoon 3 | /restoran', type: ActivityType.Playing }],
      status: 'online',
    });
  },
};

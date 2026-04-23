require('dotenv').config();

const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder
} = require('discord.js');

// ================= CLIENT =================

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

// ================= COMMANDS =================

const commands = [
  new SlashCommandBuilder()
    .setName('announce')
    .setDescription('Send announcement')
    .addStringOption(option =>
      option.setName('message')
        .setDescription('Announcement text')
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName('remind')
    .setDescription('Send reminder')
    .addStringOption(option =>
      option.setName('message')
        .setDescription('Reminder text')
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName('help')
    .setDescription('Get help info')
];

// ================= REGISTER COMMANDS =================

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  try {
    console.log('Registering commands...');

    await rest.put(
      Routes.applicationGuildCommands(
        process.env.CLIENT_ID,
        process.env.GUILD_ID
      ),
      { body: commands }
    );

    console.log('Commands registered!');
  } catch (error) {
    console.error(error);
  }
})();

// ================= EVENTS =================

// Bot ready
client.on('clientReady', () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

// 👋 Welcome message
client.on('guildMemberAdd', async (member) => {
  const channel = member.guild.channels.cache.get(
    process.env.WELCOME_CHANNEL_ID
  );

  if (!channel) return;

  channel.send(
    `👋 Welcome ${member} to **GREENHACK – Code for Impact 🌱**!\n\n` +
    `📢 Check #announcements for updates\n` +
    `❓ Ask doubts in #queries\n` +
    `🚀 Build something impactful!`
  );
});

// ================= COMMAND HANDLER =================

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const { commandName } = interaction;

  // 🔒 Maintainer Role Check
  const isMaintainer = interaction.member.roles.cache.some(
    role => role.name === process.env.MAINTAINER_ROLE_NAME
  );

  // ================= ANNOUNCE =================
  if (commandName === 'announce') {

    if (!isMaintainer) {
      return interaction.reply({
        content: '❌ Only maintainers can send announcements',
        ephemeral: true
      });
    }

    const msg = interaction.options.getString('message');

    const channel = interaction.guild.channels.cache.get(
      process.env.ANNOUNCE_CHANNEL_ID
    );

    if (!channel) {
      return interaction.reply('❌ Announcement channel not found');
    }

    await channel.send(`📢 **ANNOUNCEMENT**\n${msg}`);

    await interaction.reply({
      content: '✅ Announcement sent!',
      ephemeral: true
    });
  }

  // ================= REMIND =================
  if (commandName === 'remind') {
    const msg = interaction.options.getString('message');

    await interaction.reply(`⏰ **Reminder:** ${msg}`);
  }

  // ================= HELP =================
  if (commandName === 'help') {
    await interaction.reply(
      `❓ Ask your questions in #queries channel.\n` +
      `📢 Check #announcements for updates.`
    );
  }
});

// ================= LOGIN =================

client.login(process.env.TOKEN);
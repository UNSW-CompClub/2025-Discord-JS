import { SlashCommandBuilder } from 'discord.js';
import path from 'node:path';
import fs from 'node:fs';
import QRCode from 'qrcode';
import { createQRCode } from '../../helpers.js';

const data = new SlashCommandBuilder()
  .setName('qr')
  .addStringOption((option) =>
    option
      .setName('url')
      .setDescription(
        'The path you want students to visit. WITHOUT THE go.compclub.org'
      )
      .setRequired(true)
  )
  .setDescription('Shorten URLS with a command');

async function execute(interaction) {
  try {
    const text = interaction.options.getString('url');

    await createQRCode(text, interaction.id);

    await interaction.reply({
      content: 'Created',
      files: [`./qrs/${interaction.id}.png`],
    });
  } catch (error) {
    console.error('Error in shortenUrl command:', error);
    await interaction.reply('An error occurred while creating the short URL.');
  }
}

export { data, execute };

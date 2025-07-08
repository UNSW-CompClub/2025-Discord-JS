import { SlashCommandBuilder } from 'discord.js';
import { createQRCode } from '../../helpers.js';

const url = 'https://api.short.io/links';

const data = new SlashCommandBuilder()
  .setName('short')
  .addStringOption((option) =>
    option
      .setName('slug')
      .setDescription(
        'The path you want students to visit. WITHOUT THE go.compclub.org'
      )
      .setRequired(true)
  )
  .addStringOption((option) =>
    option
      .setName('long_url')
      .setDescription('The link you want to redirect to')
      .setRequired(true)
  )
  .setDescription('Shorten URLS with a command');

async function execute(interaction) {
  try {
    const long_url = interaction.options.getString('long_url');
    const slug = interaction.options.getString('slug');

    if (!long_url || !slug) {
      await interaction.reply('Both URL and slug are required.');
      return;
    }

    const options = {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        Authorization: process.env.SHORTURL_KEY,
      },
      body: JSON.stringify({
        skipQS: false,
        archived: false,
        allowDuplicates: false,
        originalURL: long_url,
        redirectType: 301,
        path: slug,
        domain: 'go.compclub.org',
      }),
    };

    const res = await fetch(url, options);

    if (!res.ok) {
      const errorData = await res
        .json()
        .catch(() => ({ error: 'Unknown error' }));
      await interaction.reply(
        `Error creating short URL: ${errorData.error || res.statusText}`
      );
      return;
    }

    const json = await res.json();

    if (json.shortURL) {
      // create qr cod
      await createQRCode(json.shortURL, interaction.id);

      await interaction.reply({
        content: `Short URL created: ${json.shortURL}`,
        files: [`./qrs/${interaction.id}.png`],
      });
    } else {
      await interaction.reply(
        'Short URL created successfully, but no URL returned.'
      );
    }
  } catch (error) {
    console.error('Error in shortenUrl command:', error);
    await interaction.reply('An error occurred while creating the short URL.');
  }
}

export { data, execute };

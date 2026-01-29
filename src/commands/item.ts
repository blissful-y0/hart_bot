import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  SlashCommandSubcommandBuilder,
} from 'discord.js';
import { cyphersApi } from '../api/cyphers.js';
import {
  createItemSearchEmbed,
  createItemDetailEmbed,
  createErrorEmbed,
} from '../embeds/builders.js';

export const data = new SlashCommandBuilder()
  .setName('item')
  .setDescription('아이템 관련 명령어')
  .addSubcommand((subcommand: SlashCommandSubcommandBuilder) =>
    subcommand
      .setName('search')
      .setDescription('아이템 검색')
      .addStringOption((option) =>
        option
          .setName('name')
          .setDescription('아이템 이름')
          .setRequired(true)
      )
      .addIntegerOption((option) =>
        option
          .setName('limit')
          .setDescription('검색 결과 수 (기본: 10)')
          .setMinValue(1)
          .setMaxValue(50)
      )
  )
  .addSubcommand((subcommand: SlashCommandSubcommandBuilder) =>
    subcommand
      .setName('info')
      .setDescription('아이템 상세 정보')
      .addStringOption((option) =>
        option
          .setName('item_id')
          .setDescription('아이템 ID')
          .setRequired(true)
      )
  );

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  const subcommand = interaction.options.getSubcommand();

  await interaction.deferReply();

  try {
    switch (subcommand) {
      case 'search':
        await handleSearch(interaction);
        break;
      case 'info':
        await handleInfo(interaction);
        break;
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
    await interaction.editReply({ embeds: [createErrorEmbed(errorMessage)] });
  }
}

async function handleSearch(interaction: ChatInputCommandInteraction): Promise<void> {
  const name = interaction.options.getString('name', true);
  const limit = interaction.options.getInteger('limit') || 10;

  const result = await cyphersApi.searchItems(name, undefined, undefined, limit);
  const embed = createItemSearchEmbed(result.rows);

  await interaction.editReply({ embeds: [embed] });
}

async function handleInfo(interaction: ChatInputCommandInteraction): Promise<void> {
  const itemId = interaction.options.getString('item_id', true);

  const item = await cyphersApi.getItemDetail(itemId);
  const embed = createItemDetailEmbed(item);

  await interaction.editReply({ embeds: [embed] });
}

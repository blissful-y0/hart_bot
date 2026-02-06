import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
} from 'discord.js';
import { cyphersApi } from '../api/cyphers.js';
import { createRankingEmbed, createErrorEmbed } from '../embeds/builders.js';

export const data = new SlashCommandBuilder()
  .setName('랭킹')
  .setDescription('통합 랭킹 조회')
  .addIntegerOption((option) =>
    option
      .setName('개수')
      .setDescription('조회할 순위 수 (기본: 10)')
      .setMinValue(1)
      .setMaxValue(100)
  )
  .addIntegerOption((option) =>
    option
      .setName('시작')
      .setDescription('시작 순위 (기본: 0)')
      .setMinValue(0)
  );

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  await interaction.deferReply();

  try {
    const limit = interaction.options.getInteger('개수') || 10;
    const offset = interaction.options.getInteger('시작') || 0;

    const result = await cyphersApi.getTotalRanking(offset, limit);
    const embed = createRankingEmbed(result.rows, '통합 랭킹', Math.floor(offset / limit) + 1);

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
    await interaction.editReply({ embeds: [createErrorEmbed(errorMessage)] });
  }
}

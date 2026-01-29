import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  SlashCommandSubcommandBuilder,
} from 'discord.js';
import { cyphersApi } from '../api/cyphers.js';
import { createRankingEmbed, createErrorEmbed } from '../embeds/builders.js';
import { RANKING_TYPES, TSJ_TYPES } from '../types/cyphers.js';

export const data = new SlashCommandBuilder()
  .setName('ranking')
  .setDescription('랭킹 관련 명령어')
  .addSubcommand((subcommand: SlashCommandSubcommandBuilder) =>
    subcommand
      .setName('total')
      .setDescription('통합 랭킹 조회')
      .addIntegerOption((option) =>
        option
          .setName('limit')
          .setDescription('조회할 순위 수 (기본: 10)')
          .setMinValue(1)
          .setMaxValue(100)
      )
      .addIntegerOption((option) =>
        option
          .setName('offset')
          .setDescription('시작 순위 (기본: 0)')
          .setMinValue(0)
      )
  )
  .addSubcommand((subcommand: SlashCommandSubcommandBuilder) =>
    subcommand
      .setName('character')
      .setDescription('캐릭터별 랭킹 조회')
      .addStringOption((option) =>
        option
          .setName('character_id')
          .setDescription('캐릭터 ID')
          .setRequired(true)
      )
      .addStringOption((option) =>
        option
          .setName('type')
          .setDescription('랭킹 타입')
          .setRequired(true)
          .addChoices(
            { name: '승리수', value: 'winCount' },
            { name: '승률', value: 'winRate' },
            { name: '킬수', value: 'killCount' },
            { name: '어시스트', value: 'assistCount' },
            { name: '경험치', value: 'exp' }
          )
      )
      .addIntegerOption((option) =>
        option
          .setName('limit')
          .setDescription('조회할 순위 수 (기본: 10)')
          .setMinValue(1)
          .setMaxValue(100)
      )
  )
  .addSubcommand((subcommand: SlashCommandSubcommandBuilder) =>
    subcommand
      .setName('tsj')
      .setDescription('투신전 랭킹 조회')
      .addStringOption((option) =>
        option
          .setName('type')
          .setDescription('투신전 타입')
          .setRequired(true)
          .addChoices(
            { name: '근거리', value: 'melee' },
            { name: '원거리', value: 'ranged' }
          )
      )
      .addIntegerOption((option) =>
        option
          .setName('limit')
          .setDescription('조회할 순위 수 (기본: 10)')
          .setMinValue(1)
          .setMaxValue(100)
      )
  );

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  const subcommand = interaction.options.getSubcommand();

  await interaction.deferReply();

  try {
    switch (subcommand) {
      case 'total':
        await handleTotal(interaction);
        break;
      case 'character':
        await handleCharacter(interaction);
        break;
      case 'tsj':
        await handleTsj(interaction);
        break;
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
    await interaction.editReply({ embeds: [createErrorEmbed(errorMessage)] });
  }
}

async function handleTotal(interaction: ChatInputCommandInteraction): Promise<void> {
  const limit = interaction.options.getInteger('limit') || 10;
  const offset = interaction.options.getInteger('offset') || 0;

  const result = await cyphersApi.getTotalRanking(offset, limit);
  const embed = createRankingEmbed(result.rows, '통합 랭킹', Math.floor(offset / limit) + 1);

  await interaction.editReply({ embeds: [embed] });
}

async function handleCharacter(interaction: ChatInputCommandInteraction): Promise<void> {
  const characterId = interaction.options.getString('character_id', true);
  const rankingType = interaction.options.getString('type', true);
  const limit = interaction.options.getInteger('limit') || 10;

  const result = await cyphersApi.getCharacterRanking(characterId, rankingType, 0, limit);
  const typeName = RANKING_TYPES[rankingType] || rankingType;
  const embed = createRankingEmbed(result.rows, `캐릭터 랭킹 (${typeName})`);

  await interaction.editReply({ embeds: [embed] });
}

async function handleTsj(interaction: ChatInputCommandInteraction): Promise<void> {
  const tsjType = interaction.options.getString('type', true);
  const limit = interaction.options.getInteger('limit') || 10;

  const result = await cyphersApi.getTsjRanking(tsjType, 0, limit);
  const typeName = TSJ_TYPES[tsjType] || tsjType;
  const embed = createRankingEmbed(result.rows, `투신전 랭킹 (${typeName})`);

  await interaction.editReply({ embeds: [embed] });
}

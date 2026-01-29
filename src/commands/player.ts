import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  SlashCommandSubcommandBuilder,
} from 'discord.js';
import { cyphersApi } from '../api/cyphers.js';
import {
  createPlayerSearchEmbed,
  createPlayerInfoEmbed,
  createMatchListEmbed,
  createErrorEmbed,
} from '../embeds/builders.js';

export const data = new SlashCommandBuilder()
  .setName('player')
  .setDescription('플레이어 관련 명령어')
  .addSubcommand((subcommand: SlashCommandSubcommandBuilder) =>
    subcommand
      .setName('search')
      .setDescription('닉네임으로 플레이어 검색')
      .addStringOption((option) =>
        option
          .setName('nickname')
          .setDescription('검색할 플레이어 닉네임')
          .setRequired(true)
      )
      .addStringOption((option) =>
        option
          .setName('wordtype')
          .setDescription('검색 방식')
          .addChoices(
            { name: '정확히 일치', value: 'match' },
            { name: '포함', value: 'full' }
          )
      )
  )
  .addSubcommand((subcommand: SlashCommandSubcommandBuilder) =>
    subcommand
      .setName('info')
      .setDescription('플레이어 상세 정보 조회')
      .addStringOption((option) =>
        option
          .setName('nickname')
          .setDescription('조회할 플레이어 닉네임')
          .setRequired(true)
      )
  )
  .addSubcommand((subcommand: SlashCommandSubcommandBuilder) =>
    subcommand
      .setName('matches')
      .setDescription('플레이어 매칭 기록 조회')
      .addStringOption((option) =>
        option
          .setName('nickname')
          .setDescription('조회할 플레이어 닉네임')
          .setRequired(true)
      )
      .addStringOption((option) =>
        option
          .setName('gametype')
          .setDescription('게임 타입')
          .addChoices(
            { name: '공식전', value: 'rating' },
            { name: '일반전', value: 'normal' }
          )
      )
      .addIntegerOption((option) =>
        option
          .setName('limit')
          .setDescription('조회할 경기 수 (기본: 10)')
          .setMinValue(1)
          .setMaxValue(100)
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
      case 'matches':
        await handleMatches(interaction);
        break;
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
    await interaction.editReply({ embeds: [createErrorEmbed(errorMessage)] });
  }
}

async function handleSearch(interaction: ChatInputCommandInteraction): Promise<void> {
  const nickname = interaction.options.getString('nickname', true);
  const wordType = interaction.options.getString('wordtype') || 'match';

  const result = await cyphersApi.searchPlayer(nickname, wordType);
  const embed = createPlayerSearchEmbed(result.rows);

  await interaction.editReply({ embeds: [embed] });
}

async function handleInfo(interaction: ChatInputCommandInteraction): Promise<void> {
  const nickname = interaction.options.getString('nickname', true);

  // First search for the player to get playerId
  const searchResult = await cyphersApi.searchPlayer(nickname, 'match');

  if (searchResult.rows.length === 0) {
    await interaction.editReply({
      embeds: [createErrorEmbed(`'${nickname}' 플레이어를 찾을 수 없습니다.`)],
    });
    return;
  }

  const playerId = searchResult.rows[0].playerId;
  const playerInfo = await cyphersApi.getPlayerInfo(playerId);
  const embed = createPlayerInfoEmbed(playerInfo);

  await interaction.editReply({ embeds: [embed] });
}

async function handleMatches(interaction: ChatInputCommandInteraction): Promise<void> {
  const nickname = interaction.options.getString('nickname', true);
  const gameType = interaction.options.getString('gametype') || 'rating';
  const limit = interaction.options.getInteger('limit') || 10;

  // First search for the player to get playerId
  const searchResult = await cyphersApi.searchPlayer(nickname, 'match');

  if (searchResult.rows.length === 0) {
    await interaction.editReply({
      embeds: [createErrorEmbed(`'${nickname}' 플레이어를 찾을 수 없습니다.`)],
    });
    return;
  }

  const playerId = searchResult.rows[0].playerId;
  const matchesResult = await cyphersApi.getPlayerMatches(playerId, gameType, undefined, undefined, limit);
  const embed = createMatchListEmbed(matchesResult.matches.rows, nickname);

  await interaction.editReply({ embeds: [embed] });
}

import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  SlashCommandSubcommandBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
  ComponentType,
} from 'discord.js';
import { cyphersApi } from '../api/cyphers.js';
import {
  createPlayerInfoEmbed,
  createMatchListEmbed,
  createMatchDetailEmbed,
  createErrorEmbed,
} from '../embeds/builders.js';

export const data = new SlashCommandBuilder()
  .setName('플레이어')
  .setDescription('플레이어 관련 명령어')
  .addSubcommand((subcommand: SlashCommandSubcommandBuilder) =>
    subcommand
      .setName('정보')
      .setDescription('플레이어 상세 정보 조회')
      .addStringOption((option) =>
        option
          .setName('닉네임')
          .setDescription('조회할 플레이어 닉네임')
          .setRequired(true)
      )
  )
  .addSubcommand((subcommand: SlashCommandSubcommandBuilder) =>
    subcommand
      .setName('전적')
      .setDescription('플레이어 매칭 기록 조회')
      .addStringOption((option) =>
        option
          .setName('닉네임')
          .setDescription('조회할 플레이어 닉네임')
          .setRequired(true)
      )
      .addStringOption((option) =>
        option
          .setName('게임타입')
          .setDescription('게임 타입')
          .addChoices(
            { name: '공식전', value: 'rating' },
            { name: '일반전', value: 'normal' }
          )
      )
      .addIntegerOption((option) =>
        option
          .setName('경기수')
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
      case '정보':
        await handleInfo(interaction);
        break;
      case '전적':
        await handleMatches(interaction);
        break;
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
    await interaction.editReply({ embeds: [createErrorEmbed(errorMessage)] });
  }
}

async function handleInfo(interaction: ChatInputCommandInteraction): Promise<void> {
  const nickname = interaction.options.getString('닉네임', true);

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
  const nickname = interaction.options.getString('닉네임', true);
  const gameType = interaction.options.getString('게임타입') || 'rating';
  const limit = interaction.options.getInteger('경기수') || 10;

  const searchResult = await cyphersApi.searchPlayer(nickname, 'match');

  if (searchResult.rows.length === 0) {
    await interaction.editReply({
      embeds: [createErrorEmbed(`'${nickname}' 플레이어를 찾을 수 없습니다.`)],
    });
    return;
  }

  const playerId = searchResult.rows[0].playerId;
  const matchesResult = await cyphersApi.getPlayerMatches(playerId, gameType, undefined, undefined, limit);
  const matches = matchesResult.matches.rows;
  const gameTypeId = matchesResult.matches.gameTypeId;

  const embed = createMatchListEmbed(matches, nickname, gameTypeId);

  if (matches.length > 0) {
    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('match_select')
      .setPlaceholder('경기를 선택하여 상세 정보 보기')
      .addOptions(
        matches.slice(0, 25).map((match, index) => {
          const character = match.playInfo.characterName || '알 수 없음';
          const kda = `${match.playInfo.killCount}/${match.playInfo.deathCount}/${match.playInfo.assistCount}`;
          const aceTag = match.playInfo.aceInfo?.name === 'ACE' ? ' [ACE]' : match.playInfo.aceInfo?.name === 'JOKER' ? ' [JOKER]' : '';
          const labelPrefix = gameType === 'normal'
            ? `${index + 1}. ${character} (${kda})${aceTag}`
            : `${index + 1}. ${match.playInfo.result === 'win' ? '승' : '패'} - ${character} (${kda})${aceTag}`;
          return new StringSelectMenuOptionBuilder()
            .setLabel(labelPrefix)
            .setDescription(match.map.name)
            .setValue(match.matchId);
        })
      );

    const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);

    const response = await interaction.editReply({ embeds: [embed], components: [row] });

    const collector = response.createMessageComponentCollector({
      componentType: ComponentType.StringSelect,
      time: 60_000,
    });

    collector.on('collect', async (selectInteraction) => {
      if (selectInteraction.user.id !== interaction.user.id) {
        await selectInteraction.reply({
          content: '이 메뉴는 명령어를 실행한 사용자만 사용할 수 있습니다.',
          ephemeral: true,
        });
        return;
      }

      await selectInteraction.deferUpdate();

      try {
        const matchId = selectInteraction.values[0];
        const matchDetail = await cyphersApi.getMatchDetail(matchId);
        const detailEmbeds = createMatchDetailEmbed(matchDetail);

        await selectInteraction.editReply({ embeds: detailEmbeds, components: [row] });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : '상세 정보를 불러오는 중 오류가 발생했습니다.';
        await selectInteraction.editReply({
          embeds: [createErrorEmbed(errorMessage)],
          components: [row],
        });
      }
    });

    collector.on('end', async () => {
      selectMenu.setDisabled(true);
      const disabledRow = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);
      await interaction.editReply({ components: [disabledRow] }).catch(() => {});
    });
  } else {
    await interaction.editReply({ embeds: [embed] });
  }
}

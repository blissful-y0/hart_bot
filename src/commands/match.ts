import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  SlashCommandSubcommandBuilder,
} from 'discord.js';
import { cyphersApi } from '../api/cyphers.js';
import { createMatchDetailEmbed, createErrorEmbed } from '../embeds/builders.js';

export const data = new SlashCommandBuilder()
  .setName('match')
  .setDescription('매칭 관련 명령어')
  .addSubcommand((subcommand: SlashCommandSubcommandBuilder) =>
    subcommand
      .setName('detail')
      .setDescription('매칭 상세 정보 조회')
      .addStringOption((option) =>
        option
          .setName('match_id')
          .setDescription('매칭 ID')
          .setRequired(true)
      )
  );

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  const subcommand = interaction.options.getSubcommand();

  await interaction.deferReply();

  try {
    switch (subcommand) {
      case 'detail':
        await handleDetail(interaction);
        break;
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
    await interaction.editReply({ embeds: [createErrorEmbed(errorMessage)] });
  }
}

async function handleDetail(interaction: ChatInputCommandInteraction): Promise<void> {
  const matchId = interaction.options.getString('match_id', true);

  const matchDetail = await cyphersApi.getMatchDetail(matchId);
  const embeds = createMatchDetailEmbed(matchDetail);

  await interaction.editReply({ embeds });
}

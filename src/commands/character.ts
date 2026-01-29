import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  SlashCommandSubcommandBuilder,
} from 'discord.js';
import { cyphersApi } from '../api/cyphers.js';
import { createCharacterListEmbed, createErrorEmbed } from '../embeds/builders.js';

export const data = new SlashCommandBuilder()
  .setName('character')
  .setDescription('캐릭터 관련 명령어')
  .addSubcommand((subcommand: SlashCommandSubcommandBuilder) =>
    subcommand.setName('list').setDescription('전체 캐릭터 목록 조회')
  );

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  const subcommand = interaction.options.getSubcommand();

  await interaction.deferReply();

  try {
    switch (subcommand) {
      case 'list':
        await handleList(interaction);
        break;
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
    await interaction.editReply({ embeds: [createErrorEmbed(errorMessage)] });
  }
}

async function handleList(interaction: ChatInputCommandInteraction): Promise<void> {
  const result = await cyphersApi.getCharacters();
  const embed = createCharacterListEmbed(result.rows);

  await interaction.editReply({ embeds: [embed] });
}

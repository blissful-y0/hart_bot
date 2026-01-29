import { REST, Routes, Collection } from 'discord.js';
import type { ChatInputCommandInteraction, SlashCommandBuilder, SlashCommandSubcommandsOnlyBuilder } from 'discord.js';
import { config } from '../config.js';

import * as playerCommand from './player.js';
import * as matchCommand from './match.js';
import * as rankingCommand from './ranking.js';
import * as itemCommand from './item.js';
import * as characterCommand from './character.js';

export interface Command {
  data: SlashCommandBuilder | SlashCommandSubcommandsOnlyBuilder;
  execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
}

export const commands = new Collection<string, Command>();

// Register all commands
const commandModules: Command[] = [
  playerCommand,
  matchCommand,
  rankingCommand,
  itemCommand,
  characterCommand,
];

for (const command of commandModules) {
  commands.set(command.data.name, command);
}

// Function to register slash commands with Discord
export async function registerCommands(): Promise<void> {
  const rest = new REST({ version: '10' }).setToken(config.discord.token);

  const commandData = commandModules.map((cmd) => cmd.data.toJSON());

  console.log(`Started refreshing ${commandData.length} application (/) commands.`);

  try {
    const data = await rest.put(
      Routes.applicationCommands(config.discord.clientId),
      { body: commandData }
    );

    console.log(`Successfully reloaded ${(data as unknown[]).length} application (/) commands.`);
  } catch (error) {
    console.error('Error registering commands:', error);
    throw error;
  }
}

// Run registration if this file is executed directly
const isMainModule = process.argv[1]?.includes('commands/index');
if (isMainModule) {
  registerCommands()
    .then(() => {
      console.log('Commands registered successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Failed to register commands:', error);
      process.exit(1);
    });
}

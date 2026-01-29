import { EmbedBuilder, Colors } from 'discord.js';
import type {
  PlayerInfo,
  PlayerSearchRow,
  MatchRow,
  MatchDetail,
  MatchPlayer,
  RankingRow,
  BattleItem,
  Character,
} from '../types/cyphers.js';
import { GAME_TYPES } from '../types/cyphers.js';

export function createPlayerSearchEmbed(players: PlayerSearchRow[]): EmbedBuilder {
  const embed = new EmbedBuilder()
    .setTitle('🔍 플레이어 검색 결과')
    .setColor(Colors.Blue)
    .setTimestamp();

  if (players.length === 0) {
    embed.setDescription('검색 결과가 없습니다.');
    return embed;
  }

  const description = players
    .map((player, index) => `**${index + 1}.** ${player.nickname} (Lv.${player.grade})`)
    .join('\n');

  embed.setDescription(description);
  embed.setFooter({ text: `총 ${players.length}명의 플레이어를 찾았습니다.` });

  return embed;
}

export function createPlayerInfoEmbed(player: PlayerInfo): EmbedBuilder {
  const embed = new EmbedBuilder()
    .setTitle(`📋 ${player.nickname}`)
    .setColor(Colors.Green)
    .setTimestamp();

  embed.addFields(
    { name: '레벨', value: `${player.grade}`, inline: true },
    { name: '티어', value: player.tierName || '없음', inline: true },
    { name: '클랜', value: player.clanName || '없음', inline: true }
  );

  if (player.ratingPoint !== undefined) {
    embed.addFields(
      { name: 'RP', value: `${player.ratingPoint}`, inline: true },
      { name: '최고 RP', value: `${player.maxRatingPoint || 0}`, inline: true }
    );
  }

  if (player.records && player.records.length > 0) {
    const recordsText = player.records
      .map((record) => {
        const gameType = GAME_TYPES[record.gameTypeId] || record.gameTypeId;
        const total = record.winCount + record.loseCount + record.stopCount;
        const winRate = total > 0 ? ((record.winCount / total) * 100).toFixed(1) : '0.0';
        return `**${gameType}**: ${record.winCount}승 ${record.loseCount}패 ${record.stopCount}중단 (${winRate}%)`;
      })
      .join('\n');

    embed.addFields({ name: '전적', value: recordsText || '기록 없음' });
  }

  return embed;
}

export function createMatchListEmbed(matches: MatchRow[], nickname: string): EmbedBuilder {
  const embed = new EmbedBuilder()
    .setTitle(`🎮 ${nickname}의 최근 매칭 기록`)
    .setColor(Colors.Purple)
    .setTimestamp();

  if (matches.length === 0) {
    embed.setDescription('매칭 기록이 없습니다.');
    return embed;
  }

  const description = matches
    .map((match, index) => {
      const result = match.playInfo.result === 'win' ? '✅ 승리' : '❌ 패배';
      const gameType = GAME_TYPES[match.gameTypeId] || match.gameTypeId;
      const character = match.playCharacter?.characterName || '알 수 없음';
      return `**${index + 1}.** ${result} | ${gameType} | ${character} | ${match.map.name}`;
    })
    .join('\n');

  embed.setDescription(description);
  embed.setFooter({ text: `최근 ${matches.length}경기` });

  return embed;
}

export function createMatchDetailEmbed(match: MatchDetail): EmbedBuilder[] {
  const embeds: EmbedBuilder[] = [];

  // Main match info
  const mainEmbed = new EmbedBuilder()
    .setTitle(`🎮 매칭 상세 정보`)
    .setColor(Colors.Gold)
    .setTimestamp();

  const gameType = GAME_TYPES[match.gameTypeId] || match.gameTypeId;
  mainEmbed.addFields(
    { name: '게임 타입', value: gameType, inline: true },
    { name: '맵', value: match.map.name, inline: true },
    { name: '매칭 ID', value: match.matchId.slice(0, 8) + '...', inline: true }
  );

  const startTime = new Date(match.startTime).toLocaleString('ko-KR');
  const endTime = new Date(match.endTime).toLocaleString('ko-KR');
  mainEmbed.addFields(
    { name: '시작 시간', value: startTime, inline: true },
    { name: '종료 시간', value: endTime, inline: true }
  );

  embeds.push(mainEmbed);

  // Player stats
  if (match.players && match.players.length > 0) {
    const playersEmbed = new EmbedBuilder()
      .setTitle('👥 플레이어 통계')
      .setColor(Colors.Blurple);

    const playersText = match.players
      .slice(0, 10)
      .map((player) => {
        const info = player.playInfo;
        return `**${player.nickname}** (${info.characterName})\n` +
          `K/D/A: ${info.killCount}/${info.deathCount}/${info.assistCount} | ` +
          `공격: ${info.attackPoint} | 피해: ${info.damagePoint}`;
      })
      .join('\n\n');

    playersEmbed.setDescription(playersText || '플레이어 정보 없음');
    embeds.push(playersEmbed);
  }

  return embeds;
}

export function createRankingEmbed(
  rankings: RankingRow[],
  title: string,
  page: number = 1
): EmbedBuilder {
  const embed = new EmbedBuilder()
    .setTitle(`🏆 ${title}`)
    .setColor(Colors.Gold)
    .setTimestamp();

  if (rankings.length === 0) {
    embed.setDescription('랭킹 데이터가 없습니다.');
    return embed;
  }

  const description = rankings
    .map((row) => {
      let stats = '';
      if (row.ratingPoint !== undefined) {
        stats = `RP: ${row.ratingPoint}`;
      } else if (row.winCount !== undefined) {
        stats = `${row.winCount}승 ${row.loseCount || 0}패`;
      } else if (row.exp !== undefined) {
        stats = `경험치: ${row.exp}`;
      }

      const rankChange = row.beforeRank
        ? row.rank < row.beforeRank
          ? ` ⬆️${row.beforeRank - row.rank}`
          : row.rank > row.beforeRank
          ? ` ⬇️${row.rank - row.beforeRank}`
          : ' ➡️'
        : '';

      return `**${row.rank}위${rankChange}** ${row.nickname} (Lv.${row.grade}) - ${stats}`;
    })
    .join('\n');

  embed.setDescription(description);
  embed.setFooter({ text: `페이지 ${page}` });

  return embed;
}

export function createItemSearchEmbed(items: BattleItem[]): EmbedBuilder {
  const embed = new EmbedBuilder()
    .setTitle('🔧 아이템 검색 결과')
    .setColor(Colors.Orange)
    .setTimestamp();

  if (items.length === 0) {
    embed.setDescription('검색 결과가 없습니다.');
    return embed;
  }

  const description = items
    .map((item, index) => {
      return `**${index + 1}.** ${item.itemName}\n` +
        `슬롯: ${item.slotName} | 등급: ${item.rarityName}`;
    })
    .join('\n\n');

  embed.setDescription(description);
  embed.setFooter({ text: `총 ${items.length}개의 아이템` });

  return embed;
}

export function createItemDetailEmbed(item: BattleItem): EmbedBuilder {
  const embed = new EmbedBuilder()
    .setTitle(`🔧 ${item.itemName}`)
    .setColor(getRarityColor(item.rarityCode))
    .setTimestamp();

  embed.addFields(
    { name: '슬롯', value: item.slotName, inline: true },
    { name: '등급', value: item.rarityName, inline: true },
    { name: '시즌', value: item.seasonName || '없음', inline: true }
  );

  if (item.explain) {
    embed.addFields({ name: '설명', value: item.explain });
  }

  if (item.explainDetail) {
    embed.addFields({ name: '상세 설명', value: item.explainDetail.slice(0, 1024) });
  }

  return embed;
}

export function createCharacterListEmbed(characters: Character[], page: number = 1): EmbedBuilder {
  const embed = new EmbedBuilder()
    .setTitle('🎭 캐릭터 목록')
    .setColor(Colors.Aqua)
    .setTimestamp();

  if (characters.length === 0) {
    embed.setDescription('캐릭터 데이터가 없습니다.');
    return embed;
  }

  const description = characters
    .map((char, index) => `**${index + 1}.** ${char.characterName}`)
    .join('\n');

  embed.setDescription(description);
  embed.setFooter({ text: `총 ${characters.length}명의 캐릭터 | 페이지 ${page}` });

  return embed;
}

export function createErrorEmbed(message: string): EmbedBuilder {
  return new EmbedBuilder()
    .setTitle('❌ 오류')
    .setDescription(message)
    .setColor(Colors.Red)
    .setTimestamp();
}

function getRarityColor(rarityCode: string): number {
  const colors: Record<string, number> = {
    common: Colors.Grey,
    uncommon: Colors.Green,
    rare: Colors.Blue,
    unique: Colors.Purple,
    epic: Colors.Gold,
    legendary: Colors.Orange,
  };
  return colors[rarityCode.toLowerCase()] || Colors.Default;
}

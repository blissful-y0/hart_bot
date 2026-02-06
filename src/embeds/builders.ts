import { EmbedBuilder, Colors } from 'discord.js';
import type {
  PlayerInfo,
  MatchRow,
  MatchDetail,
  MatchPlayer,
  RankingRow,
} from '../types/cyphers.js';
import { GAME_TYPES } from '../types/cyphers.js';

export function createPlayerInfoEmbed(player: PlayerInfo): EmbedBuilder {
  const embed = new EmbedBuilder()
    .setTitle(`📋 ${player.nickname}`)
    .setColor(Colors.Green)
    .setTimestamp();

  embed.addFields(
    { name: '레벨', value: `${player.grade}`, inline: true },
    { name: '티어', value: player.tierName || '언랭크', inline: true },
    { name: '클랜', value: player.clanName || '없음', inline: true }
  );

  if (player.ratingPoint !== undefined) {
    embed.addFields(
      { name: 'RP', value: `${player.ratingPoint}`, inline: true },
      { name: '최고 RP', value: `${player.maxRatingPoint || 0}`, inline: true }
    );
  }

  const ratingRecord = player.records?.find((record) => record.gameTypeId === 'rating');
  if (ratingRecord) {
    const total = ratingRecord.winCount + ratingRecord.loseCount + ratingRecord.stopCount;
    const winRate = total > 0 ? ((ratingRecord.winCount / total) * 100).toFixed(1) : '0.0';
    const recordText =
      `**공식전**: ${ratingRecord.winCount}승 ${ratingRecord.loseCount}패 ` +
      `${ratingRecord.stopCount}중단 (${winRate}%)`;

    embed.addFields({ name: '전적', value: recordText });
  } else {
    embed.addFields({ name: '전적', value: '공식전 기록 없음' });
  }

  return embed;
}

export function createMatchListEmbed(
  matches: MatchRow[],
  nickname: string,
  gameTypeId?: string
): EmbedBuilder {
  const isNormalGame = gameTypeId === 'normal';
  const gameTypeName = gameTypeId ? GAME_TYPES[gameTypeId] || gameTypeId : '';
  const embed = new EmbedBuilder()
    .setTitle(`🎮 ${nickname}의 최근 ${gameTypeName} 기록`)
    .setColor(Colors.Purple)
    .setTimestamp();

  if (matches.length === 0) {
    embed.setDescription('매칭 기록이 없습니다.');
    return embed;
  }

  const description = matches
    .map((match, index) => {
      const character = match.playInfo.characterName || '알 수 없음';
      const level = match.playInfo.level || '?';
      const kda = `${match.playInfo.killCount}/${match.playInfo.deathCount}/${match.playInfo.assistCount}`;
      const partyInfo = match.playInfo.partyUserCount > 1 ? `${match.playInfo.partyUserCount}인` : '솔로';
      const aceTag = match.playInfo.aceInfo?.name === 'ACE' ? ' [ACE]' : match.playInfo.aceInfo?.name === 'JOKER' ? ' [JOKER]' : '';
      if (isNormalGame) {
        return `\`${index + 1}.\` **${character}** Lv.${level} | KDA: ${kda} | ${partyInfo}${aceTag}\n└ ${match.map.name}`;
      }
      const result = match.playInfo.result === 'win' ? '🟢 승리' : '🔴 패배';
      return `\`${index + 1}.\` ${result} **${character}** Lv.${level} | KDA: ${kda} | ${partyInfo}${aceTag}\n└ ${match.map.name}`;
    })
    .join('\n');

  embed.setDescription(description);
  embed.setFooter({ text: `최근 ${matches.length}경기 • 아래 메뉴에서 경기 선택 시 상세 정보 표시` });

  return embed;
}

export function createMatchDetailEmbed(match: MatchDetail): EmbedBuilder[] {
  const embeds: EmbedBuilder[] = [];
  const isNormalGame = match.gameTypeId === 'normal';

  const gameType = GAME_TYPES[match.gameTypeId] || match.gameTypeId;
  const startTime = new Date(match.startTime).toLocaleString('ko-KR', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  // Main match info
  const mainEmbed = new EmbedBuilder()
    .setTitle(`🎮 매칭 상세 정보`)
    .setDescription(`**${gameType}** | ${match.map.name} | ${startTime}`)
    .setColor(Colors.Gold)
    .setTimestamp();

  embeds.push(mainEmbed);

  // Player stats by team
  if (match.players && match.players.length > 0) {
    // Sort players by team using teams info if available
    const team1Players: MatchPlayer[] = [];
    const team2Players: MatchPlayer[] = [];

    if (match.teams && match.teams.length >= 2) {
      const team1Ids = new Set(match.teams[0].players);
      match.players.forEach((p) => {
        if (team1Ids.has(p.playerId)) {
          team1Players.push(p);
        } else {
          team2Players.push(p);
        }
      });
    } else {
      // Fallback: split in half
      const mid = Math.ceil(match.players.length / 2);
      team1Players.push(...match.players.slice(0, mid));
      team2Players.push(...match.players.slice(mid));
    }

    const team1Result = match.teams?.[0]?.result === 'win' ? '🏆 승리' : '💀 패배';
    const team2Result = match.teams?.[1]?.result === 'win' ? '🏆 승리' : '💀 패배';

    // Team 1 embed
    const team1Embed = new EmbedBuilder()
      .setTitle(isNormalGame ? '팀 1' : `팀 1 ${team1Result}`)
      .setColor(
        isNormalGame ? Colors.Blurple : match.teams?.[0]?.result === 'win' ? Colors.Green : Colors.Red
      );

    const team1Text = formatTeamPlayers(team1Players);
    team1Embed.setDescription(team1Text || '플레이어 정보 없음');
    embeds.push(team1Embed);

    // Team 2 embed
    const team2Embed = new EmbedBuilder()
      .setTitle(isNormalGame ? '팀 2' : `팀 2 ${team2Result}`)
      .setColor(
        isNormalGame ? Colors.Blurple : match.teams?.[1]?.result === 'win' ? Colors.Green : Colors.Red
      );

    const team2Text = formatTeamPlayers(team2Players);
    team2Embed.setDescription(team2Text || '플레이어 정보 없음');
    embeds.push(team2Embed);
  }

  return embeds;
}

function formatTeamPlayers(players: MatchPlayer[]): string {
  return players
    .map((player) => {
      const info = player.playInfo;
      const kda = `${info.killCount}/${info.deathCount}/${info.assistCount}`;
      const kdaRatio =
        info.deathCount === 0
          ? (info.killCount + info.assistCount).toFixed(1)
          : ((info.killCount + info.assistCount) / info.deathCount).toFixed(1);

      const aceTag = info.aceInfo?.name === 'ACE' ? ' [ACE]' : info.aceInfo?.name === 'JOKER' ? ' [JOKER]' : '';

      return (
        `**${player.nickname}**${aceTag} (${info.characterName} Lv.${info.level})\n` +
        `┣ KDA: **${kda}** (${kdaRatio})\n` +
        `┣ 공격량: ${info.attackPoint.toLocaleString()} | 피해량: ${info.damagePoint.toLocaleString()}\n` +
        `┗ 전투: ${info.battlePoint.toLocaleString()} | 시야: ${info.sightPoint.toLocaleString()}`
      );
    })
    .join('\n\n');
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

export function createErrorEmbed(message: string): EmbedBuilder {
  return new EmbedBuilder()
    .setTitle('❌ 오류')
    .setDescription(message)
    .setColor(Colors.Red)
    .setTimestamp();
}

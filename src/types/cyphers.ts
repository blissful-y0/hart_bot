// Player Types
export interface PlayerSearchResult {
  rows: PlayerSearchRow[];
}

export interface PlayerSearchRow {
  playerId: string;
  nickname: string;
  grade: number;
}

export interface PlayerInfo {
  playerId: string;
  nickname: string;
  grade: number;
  clanName?: string;
  ratingPoint?: number;
  maxRatingPoint?: number;
  tierName?: string;
  records: PlayerRecord[];
}

export interface PlayerRecord {
  gameTypeId: string;
  winCount: number;
  loseCount: number;
  stopCount: number;
}

export interface PlayerMatches {
  matches: {
    rows: MatchRow[];
  };
}

export interface MatchRow {
  matchId: string;
  gameTypeId: string;
  playInfo: PlayInfo;
  map: MapInfo;
  playCharacter?: CharacterInfo;
}

export interface PlayInfo {
  result: string;
  random: boolean;
  partyUserCount: number;
}

export interface MapInfo {
  mapId: string;
  name: string;
}

export interface CharacterInfo {
  characterId: string;
  characterName: string;
  level: number;
}

// Match Types
export interface MatchDetail {
  matchId: string;
  gameTypeId: string;
  startTime: string;
  endTime: string;
  map: MapInfo;
  teams: TeamInfo[];
  players: MatchPlayer[];
}

export interface TeamInfo {
  result: string;
  players: string[];
}

export interface MatchPlayer {
  playerId: string;
  nickname: string;
  playInfo: MatchPlayInfo;
  position: PositionInfo;
  items: ItemInfo[];
}

export interface MatchPlayInfo {
  characterId: string;
  characterName: string;
  level: number;
  killCount: number;
  deathCount: number;
  assistCount: number;
  attackPoint: number;
  damagePoint: number;
  battlePoint: number;
  sightPoint: number;
}

export interface PositionInfo {
  name: string;
  explain: string;
  attribute: AttributeInfo[];
}

export interface AttributeInfo {
  level: number;
  id: string;
  name: string;
}

export interface ItemInfo {
  itemId: string;
  itemName: string;
  slotCode: string;
  slotName: string;
  rarityCode: string;
  rarityName: string;
}

// Ranking Types
export interface RankingResponse {
  rows: RankingRow[];
}

export interface RankingRow {
  rank: number;
  beforeRank?: number;
  playerId: string;
  nickname: string;
  grade: number;
  clanName?: string;
  ratingPoint?: number;
  maxRatingPoint?: number;
  tierName?: string;
  winCount?: number;
  loseCount?: number;
  exp?: number;
  characterId?: string;
  characterName?: string;
}

// Item Types
export interface ItemSearchResponse {
  rows: BattleItem[];
}

export interface BattleItem {
  itemId: string;
  itemName: string;
  slotCode: string;
  slotName: string;
  rarityCode: string;
  rarityName: string;
  seasonCode: string;
  seasonName: string;
  explain?: string;
  explainDetail?: string;
}

// Character Types
export interface CharacterListResponse {
  rows: Character[];
}

export interface Character {
  characterId: string;
  characterName: string;
}

// Game Type Constants
export const GAME_TYPES: Record<string, string> = {
  rating: '공식전',
  normal: '일반전',
};

// Ranking Type Constants
export const RANKING_TYPES: Record<string, string> = {
  winCount: '승리수',
  winRate: '승률',
  killCount: '킬수',
  assistCount: '어시스트',
  exp: '경험치',
};

// TSJ Type Constants
export const TSJ_TYPES: Record<string, string> = {
  melee: '근거리',
  ranged: '원거리',
};

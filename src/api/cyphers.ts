import axios, { AxiosInstance, AxiosError } from 'axios';
import { config } from '../config.js';
import type {
  PlayerSearchResult,
  PlayerInfo,
  PlayerMatches,
  MatchDetail,
  RankingResponse,
  ItemSearchResponse,
  BattleItem,
  CharacterListResponse,
} from '../types/cyphers.js';

export class CyphersAPI {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: config.neople.baseUrl,
      params: {
        apikey: config.neople.apiKey,
      },
    });
  }

  private handleError(error: unknown): never {
    if (error instanceof AxiosError) {
      const status = error.response?.status;
      const message = error.response?.data?.error?.message;

      if (status === 404) {
        throw new Error('요청한 데이터를 찾을 수 없습니다.');
      }
      if (status === 400) {
        throw new Error('잘못된 요청입니다.');
      }
      if (status === 403) {
        throw new Error('API 키가 유효하지 않습니다.');
      }
      if (status === 503) {
        throw new Error('API 서버가 점검 중입니다.');
      }
      throw new Error(message || 'API 요청 중 오류가 발생했습니다.');
    }
    throw error;
  }

  // Player APIs
  async searchPlayer(nickname: string, wordType: string = 'match'): Promise<PlayerSearchResult> {
    try {
      const response = await this.client.get('/cy/players', {
        params: { nickname, wordType },
      });
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async getPlayerInfo(playerId: string): Promise<PlayerInfo> {
    try {
      const response = await this.client.get(`/cy/players/${playerId}`);
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async getPlayerMatches(
    playerId: string,
    gameTypeId: string = 'rating',
    startDate?: string,
    endDate?: string,
    limit: number = 10
  ): Promise<PlayerMatches> {
    try {
      const params: Record<string, string | number> = {
        gameTypeId,
        limit,
      };
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await this.client.get(`/cy/players/${playerId}/matches`, { params });
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  // Match APIs
  async getMatchDetail(matchId: string): Promise<MatchDetail> {
    try {
      const response = await this.client.get(`/cy/matches/${matchId}`);
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  // Ranking APIs
  async getTotalRanking(offset: number = 0, limit: number = 10): Promise<RankingResponse> {
    try {
      const response = await this.client.get('/cy/ranking/ratingpoint', {
        params: { offset, limit },
      });
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async getCharacterRanking(
    characterId: string,
    rankingType: string = 'winCount',
    offset: number = 0,
    limit: number = 10
  ): Promise<RankingResponse> {
    try {
      const response = await this.client.get(`/cy/ranking/characters/${characterId}/${rankingType}`, {
        params: { offset, limit },
      });
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async getTsjRanking(
    tsjType: string,
    offset: number = 0,
    limit: number = 10
  ): Promise<RankingResponse> {
    try {
      const response = await this.client.get(`/cy/ranking/tsj/${tsjType}`, {
        params: { offset, limit },
      });
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  // Item APIs
  async searchItems(
    itemName?: string,
    slotCode?: string,
    rarityCode?: string,
    limit: number = 10
  ): Promise<ItemSearchResponse> {
    try {
      const params: Record<string, string | number> = { limit };
      if (itemName) params.itemName = itemName;
      if (slotCode) params.slotCode = slotCode;
      if (rarityCode) params.rarityCode = rarityCode;

      const response = await this.client.get('/cy/battleitems', { params });
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async getItemDetail(itemId: string): Promise<BattleItem> {
    try {
      const response = await this.client.get(`/cy/battleitems/${itemId}`);
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  // Character APIs
  async getCharacters(): Promise<CharacterListResponse> {
    try {
      const response = await this.client.get('/cy/characters');
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }
}

export const cyphersApi = new CyphersAPI();

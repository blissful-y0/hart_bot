# Hart Bot - Cyphers API Discord Bot

Neople Cyphers API를 활용한 Discord 봇입니다.

## 기능

### 플레이어 명령어 (`/player`)
- `/player search <nickname>` - 닉네임으로 플레이어 검색
- `/player info <nickname>` - 플레이어 상세 정보 조회
- `/player matches <nickname>` - 매칭 기록 조회

### 매칭 명령어 (`/match`)
- `/match detail <match_id>` - 매칭 상세 정보 조회

### 랭킹 명령어 (`/ranking`)
- `/ranking total [limit]` - 통합 랭킹 조회
- `/ranking character <character_id> <type>` - 캐릭터별 랭킹 조회
- `/ranking tsj <type>` - 투신전 랭킹 조회

### 아이템 명령어 (`/item`)
- `/item search <name>` - 아이템 검색
- `/item info <item_id>` - 아이템 상세 정보

### 캐릭터 명령어 (`/character`)
- `/character list` - 전체 캐릭터 목록

## 설치

```bash
# 의존성 설치
yarn install

# 환경 변수 설정
cp .env.example .env
# .env 파일을 편집하여 토큰 설정
```

## 환경 변수

```env
DISCORD_TOKEN=your_discord_bot_token
DISCORD_CLIENT_ID=your_discord_client_id
NEOPLE_API_KEY=your_neople_api_key
```

## 실행

```bash
# 개발 모드
yarn dev

# 프로덕션 빌드
yarn build
yarn start
```

## 기술 스택

- Node.js + TypeScript
- discord.js v14
- axios
- tsx (개발용 런타임)

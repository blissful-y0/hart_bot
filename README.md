# Hart Bot - Cyphers API Discord Bot

Neople Cyphers API를 활용한 Discord 봇입니다.

## 기능

### 플레이어 명령어 (`/플레이어`)
- `/플레이어 검색 <닉네임>` - 닉네임으로 플레이어 검색
- `/플레이어 정보 <닉네임>` - 플레이어 상세 정보 조회
- `/플레이어 전적 <닉네임>` - 매칭 기록 조회
- `/플레이어 카드 <닉네임>` - 카드 이미지 생성

### 매칭 명령어 (`/매치`)
- `/매치 상세 <매치아이디>` - 매칭 상세 정보 조회

### 랭킹 명령어 (`/랭킹`)
- `/랭킹 통합 [개수]` - 통합 랭킹 조회
- `/랭킹 캐릭터 <캐릭터아이디> <기준>` - 캐릭터별 랭킹 조회
- `/랭킹 투신전 <종류>` - 투신전 랭킹 조회

### 아이템 명령어 (`/아이템`)
- `/아이템 검색 <이름>` - 아이템 검색
- `/아이템 정보 <아이템아이디>` - 아이템 상세 정보

### 캐릭터 명령어 (`/캐릭터`)
- `/캐릭터 목록` - 전체 캐릭터 목록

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

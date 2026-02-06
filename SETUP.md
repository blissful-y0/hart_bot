# Hart Bot 설정 가이드

## 환경 변수 설정

프로젝트 루트에 `.env` 파일을 생성하고 다음 값을 설정하세요:

```env
DISCORD_TOKEN=your_discord_bot_token
DISCORD_CLIENT_ID=your_discord_application_id
NEOPLE_API_KEY=your_neople_api_key
```

---

## 1. Discord 봇 설정

### 1.1 Discord Application 생성

1. [Discord Developer Portal](https://discord.com/developers/applications)에 접속
2. **"New Application"** 클릭
3. 애플리케이션 이름 입력 후 생성

### 1.2 Bot Token 발급

1. 좌측 메뉴에서 **"Bot"** 클릭
2. **"Reset Token"** 클릭하여 토큰 발급
3. 토큰을 복사하여 `.env`의 `DISCORD_TOKEN`에 입력

> ⚠️ **주의**: 토큰은 한 번만 표시됩니다. 안전한 곳에 보관하세요.

### 1.3 Client ID 확인

1. 좌측 메뉴에서 **"OAuth2"** → **"General"** 클릭
2. **"Client ID"** 복사
3. `.env`의 `DISCORD_CLIENT_ID`에 입력

### 1.4 봇 권한 설정

1. 좌측 메뉴에서 **"Bot"** 클릭
2. **Privileged Gateway Intents** 섹션에서 필요한 인텐트 활성화:
   - `SERVER MEMBERS INTENT` (필요시)
   - `MESSAGE CONTENT INTENT` (필요시)

### 1.5 봇을 서버에 초대

1. 좌측 메뉴에서 **"OAuth2"** → **"URL Generator"** 클릭
2. **Scopes** 선택:
   - `bot`
   - `applications.commands`
3. **Bot Permissions** 선택:
   - `Send Messages`
   - `Use Slash Commands`
   - `Embed Links`
4. 생성된 URL로 봇을 서버에 초대

---

## 2. Neople API 설정

### 2.1 API 키 발급

1. [Neople 개발자센터](https://developers.neople.co.kr/)에 접속
2. 로그인 후 **"내 애플리케이션"** 클릭
3. **"애플리케이션 등록"** 클릭
4. 정보 입력 후 등록
5. 발급된 API 키를 `.env`의 `NEOPLE_API_KEY`에 입력

---

## 3. 실행

```bash
# 의존성 설치
yarn install

# 개발 모드 실행
yarn dev

# 프로덕션 빌드
yarn build
yarn start
```

---

## 문제 해결

### TokenInvalid 에러
- Discord 토큰이 올바른지 확인
- 토큰을 재발급 받아서 다시 시도

### Missing environment variable 에러
- `.env` 파일이 프로젝트 루트에 있는지 확인
- 모든 필수 환경 변수가 설정되었는지 확인

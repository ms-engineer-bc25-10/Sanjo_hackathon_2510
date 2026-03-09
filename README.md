# 三条ものづくりノート

Chromebook 向け動画撮影ナビ・編集支援アプリ。Next.js + FastAPI + Supabase + Vertex AI (Gemini) + GCS + ffmpeg。

---

## 技術スタック

| レイヤー       | 技術                         |
|----------------|------------------------------|
| フロントエンド | Next.js (React) / TypeScript |
| バックエンド   | FastAPI (Python)             |
| DB             | PostgreSQL on Supabase       |
| ストレージ     | Google Cloud Storage (GCS)   |
| AI             | Vertex AI (Gemini 2.5 Flash) |
| 動画編集       | ffmpeg（Python スクリプト経由） |

---

## 環境構築（Docker）

**前提**: Docker Desktop がインストール済みであること（Mac / Windows 共通）。

### 1. リポジトリのクローンと .env の準備

```bash
git clone <リポジトリURL>
cd Sanjo_hackathon_2510
cp .env.example .env
```

**フロントエンド用（推奨）**: Next.js は `frontend/.env.local` を参照する。Docker ではルートの `.env` を compose が渡すが、フロントだけホストで `npm run dev` する場合や、どの変数が必要か分かるようにするため、以下も実行しておくとよい。

```bash
cp frontend/.env.example frontend/.env.local
```

`.env` を開き、以下を設定する（デモ時は Supabase / GCP の値がなくてもコンテナ起動までは可能）。

- `SUPABASE_URL` / `SUPABASE_SERVICE_KEY` … Supabase のプロジェクト URL と service role key
- `VERTEX_AI_PROJECT` / `VERTEX_AI_LOCATION` … GCP プロジェクト ID とリージョン
- `GCS_BUCKET` … 使用する GCS バケット名
- （必要なら）`GOOGLE_APPLICATION_CREDENTIALS` … サービスアカウント鍵 JSON のパス

### 2. コンテナのビルドと起動

```bash
docker compose up --build
```

- **バックエンド**: http://localhost:8000  
- **フロントエンド**: http://localhost:3000  

ヘルスチェック: http://localhost:8000/health

### 3. バックグラウンドで動かす場合

```bash
docker compose up --build -d
```

ログ確認: `docker compose logs -f`  
停止: `docker compose down`

---

## Mac と Windows の違い・注意点

- **Docker Desktop**: Mac と Windows の両方で [Docker Desktop](https://www.docker.com/products/docker-desktop/) を入れ、WSL2（Windows）を有効にしておくと同じ手順で動かせます。
- **Windows**: ファイル変更のホットリロードが効かない場合は、プロジェクトルートの `.env` に `WATCHPACK_POLLING=true` を追加してください（`docker-compose.yml` の frontend で既に設定済みです）。
- **改行コード**: チームで Git の `core.autocrlf` を揃えると差分が減ります。  
  - Mac: `git config core.autocrlf input`  
  - Windows: `git config core.autocrlf true`

---

## 開発の進め方

- **フロント**: `frontend/` を編集すると Next.js の dev サーバーがリロードします（volume マウント済み）。
- **バックエンド**: `backend/` を編集すると uvicorn の `--reload` で再起動します。
- **ffmpeg**: バックエンドコンテナ内にインストール済みです。Gemini が生成した Python スクリプト（ffmpeg コマンド）をバックエンドで実行する想定です。
- **DB**: Supabase のプロジェクトを作成し、接続情報を `.env` に設定してください。マイグレーション・テーブル設計は Supabase のダッシュボードで行えます。

### Lint / Format

`node_modules` はコンテナ内で管理しているため、**ローカルで `npm install` は不要**です。
`package.json` を変更した場合は `docker compose up --build` で再ビルドしてください。

```bash
# コードフォーマット（Prettier）
docker compose exec frontend npm run format

# Lint チェック＋自動修正（ESLint）
docker compose exec frontend npm run lint:fix

# フォーマットの差分確認のみ（CI 等）
docker compose exec frontend npm run format:check
```

---

## デモ時の前提（11.2 より）

- デモはローカルで FastAPI を直接（Docker 経由で）起動して実施。
- DB は Supabase（PostgreSQL）。Supabase プロジェクトを作成し、FastAPI から Python SDK で接続。
- Vertex AI（Gemini）の API はスクールから付与されるキーを使用。
- ffmpeg はバックエンドコンテナに含まれているため、追加インストール不要。
- 動画はバックエンドで 480p 程度に圧縮してから Gemini に送信（処理速度・コストのため）。

---

## ディレクトリ構成

```
Sanjo_hackathon_2510/
├── docker-compose.yml   # フロント・バックエンドのコンテナ定義
├── .env.example        # 環境変数テンプレート（ルート）
├── backend/            # FastAPI（Python + ffmpeg）
│   ├── Dockerfile
│   ├── requirements.txt
│   └── main.py
└── frontend/           # Next.js (TypeScript)
    ├── .env.example    # フロント用 → コピーして .env.local にする
    ├── Dockerfile
    ├── package.json
    ├── app/
    └── ...
```

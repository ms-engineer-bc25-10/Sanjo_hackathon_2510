# 三条ものづくりノート

> 新潟県三条市の子どもたちが、ものづくり体験を動画で記録・振り返り・成長を実感できる Chromebook 向け Web アプリ。

<p align="center"><img src="docs/assets/app_top.png" alt="アプリトップページ" width="50%"></p>

## アプリ概要

**三条ものづくりノート**は、三条市の子どもたちが学校・家庭・地域でのものづくり体験を記録し、自分の成長を時系列で振り返るデジタルポートフォリオアプリです。

体験をショート動画で蓄積することで、子どもが自己理解を深め、三条のものづくりと自分自身のつながりを実感できる郷土愛を育みます。

- **体験を動画で記録** — Before・Process・After の3素材をアップロード
- **振り返りフォーム** — 活動名・場所・タグ・感想（200文字以内）を入力
- **AIの感想アドバイス** — 子どもの書いた文章をより良くし、子どもの言葉を引き出す
- **ショート動画自動生成** — ffmpeg で最大19秒のショート動画を生成
- **ポートフォリオ一覧** — 体験カードを時系列で蓄積・振り返り
- **対象** — 学校支給 Chromebook を使う小学生（主に5年生）

[デモ動画を見る（Google Drive）](https://drive.google.com/file/d/1q_g5znyQJF6NN8JurKIUuyUfqXFXLMJS/view?usp=sharing)音声ありでご覧ください

## 開発環境のセットアップ

**前提**: Docker Desktop がインストール済みであること。

### 1. クローンと環境変数の準備

```bash
git clone <リポジトリURL>
cd Sanjo_hackathon_2510
cp .env.example .env
cp frontend/.env.example frontend/.env.local
```

`.env` を開き、以下を設定する。

| 変数名                                     | 説明                                          |
| ------------------------------------------ | --------------------------------------------- |
| `SUPABASE_URL` / `SUPABASE_SERVICE_KEY`    | Supabase プロジェクト URL と service role key |
| `VERTEX_AI_PROJECT` / `VERTEX_AI_LOCATION` | GCP プロジェクト ID とリージョン              |
| `GCS_BUCKET`                               | GCS バケット名                                |
| `GOOGLE_APPLICATION_CREDENTIALS`           | `/run/secrets/gcp-sa.json`（変更不要）        |

### 1-b. GCP サービスアカウント鍵を配置

> **このJSONファイルはGitに含まれていません。**
> このコマンドはこのプロジェクトのルートディレクトリで実行して大丈夫です。

```bash
# 保存先フォルダを作成（プロジェクト外のホームディレクトリに置く）
mkdir -p ~/.gcp

# もらったJSONファイルを配置
mv ~/Downloads/sanjo-hackathon-xxxxxxxxxx.json ~/.gcp/sanjo-service-account.json

# 自分以外は読めないよう権限を制限
chmod 600 ~/.gcp/sanjo-service-account.json
```

`~/.gcp/` はプロジェクトフォルダの **外** にある隠しフォルダです。Gitには含まれません。
Dockerが起動するとこのファイルをコンテナ内の `/run/secrets/gcp-sa.json` として読み込みます。

### 2. ローカルに依存関係をインストール（VSCode の型補完用）

```bash
cd frontend
npm install
cd ..
```

> Docker コンテナ内にも依存関係は入りますが、VSCode の TypeScript 補完が動くにはローカルの `node_modules` が必要です。

### 3. コンテナをビルドして起動

```bash
docker compose up --build
```

| URL                          | 説明           |
| ---------------------------- | -------------- |
| http://localhost:3000        | フロントエンド |
| http://localhost:8000        | バックエンド   |
| http://localhost:8000/health | ヘルスチェック |

バックグラウンドで動かす場合: `docker compose up --build -d`
ログ確認: `docker compose logs -f`
停止: `docker compose down`

---

## 日常の開発フロー

- **フロント** (`frontend/`): 編集すると Next.js が自動リロード（volume マウント済み）
- **バックエンド** (`backend/`): 編集すると uvicorn が自動再起動（`--reload` 有効）
- **`package.json` を変更した場合**: `docker compose up --build` で再ビルド

### Lint / Format

```bash
# フォーマット（Prettier）
docker compose exec frontend npm run format

# Lint + 自動修正（ESLint）
docker compose exec frontend npm run lint:fix
```

---

## OS 別の注意点

| OS      | 注意点                                                                   |
| ------- | ------------------------------------------------------------------------ |
| Windows | ホットリロードが効かない場合は `.env` に `WATCHPACK_POLLING=true` を追加 |
| Windows | `git config core.autocrlf true` を設定しておくと改行コードの差分が出ない |
| Mac     | `git config core.autocrlf input`                                         |

---

## 技術スタック

| レイヤー       | 技術                                                    |
| -------------- | ------------------------------------------------------- |
| フロントエンド | Next.js (React) / TypeScript                            |
| バックエンド   | FastAPI (Python)                                        |
| DB             | PostgreSQL on Supabase                                  |
| ストレージ     | Google Cloud Storage (GCS)                              |
| AI             | Vertex AI (Gemini 2.5 Flash)                            |
| 動画編集       | ffmpeg（Python スクリプト経由、バックエンドコンテナ内） |

---

## ディレクトリ構成

```
Sanjo_hackathon_2510/
├── docker-compose.yml
├── .env.example
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── main.py          # FastAPI エントリーポイント
└── frontend/
    ├── .env.example
    ├── Dockerfile
    ├── package.json
    └── app/             # Next.js App Router
```

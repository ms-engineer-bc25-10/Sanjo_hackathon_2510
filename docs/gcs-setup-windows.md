# GCS（Google Cloud Storage）接続セットアップ手順

## 対象: Windowsユーザー向け

---

## 前提条件

- Docker Desktop for Windows がインストール済みであること
- GCP プロジェクトへのアクセス権があること
- Git でリポジトリをクローン済みであること

---

## Step 1: Google Cloud SDK をインストールする

> リポジトリ内の `google-cloud-sdk/` フォルダは Mac 版です。Windows では別途インストールが必要です。

1. [Google Cloud SDK インストーラー（Windows版）](https://cloud.google.com/sdk/docs/install#windows) をダウンロード
2. ダウンロードした `GoogleCloudSDKInstaller.exe` を実行
3. インストール完了後、**「Start Google Cloud SDK Shell」にチェックを入れたまま** 「Finish」をクリック
4. 開いたシェルで以下を実行してログイン:

```powershell
gcloud init
```

5. ブラウザが開くので Google アカウントでログイン
6. プロジェクト選択で **`sanjo-hackathon-20260404`** を選択
7. インストール確認:

```powershell
gcloud version
# Google Cloud SDK X.X.X と表示されれば OK
```

---

## Step 2: サービスアカウント鍵をダウンロードする

> **注意**: 鍵ファイルは絶対に Git にコミットしないでください。

---

## Step 3: 鍵ファイルを所定の場所に配置する

Windows では `C:\Users\<あなたのユーザー名>\.gcp\` フォルダに置きます。

### PowerShell で実行（管理者不要）

```powershell
# フォルダ作成
New-Item -ItemType Directory -Force -Path "$env:USERPROFILE\.gcp"

# ダウンロードしたJSONファイルをリネームして移動
# ダウンロードしたファイルのパスは適宜変更してください
Move-Item "$env:USERPROFILE\Downloads\sanjo-hackathon-*.json" "$env:USERPROFILE\.gcp\sanjo-service-account.json"
```

### 手動でやる場合

1. エクスプローラーで `C:\Users\<あなたのユーザー名>\` を開く
2. `.gcp` フォルダを作成（`.` で始まるフォルダ）
3. ダウンロードしたJSONファイルを `sanjo-service-account.json` にリネームして配置

最終的なパス:

```
C:\Users\<あなたのユーザー名>\.gcp\sanjo-service-account.json
```

---

## Step 4: .env ファイルを設定する

リポジトリのルートに `.env` ファイルを作成します（`.env.example` をコピー）。

```powershell
# リポジトリのルートで実行
Copy-Item .env.example .env
```

`.env` をテキストエディタで開き、以下の項目を編集します。

### 変更が必要な箇所

```env
# Windows の場合: バックスラッシュ(\)ではなくスラッシュ(/)を使う
GCP_KEY_PATH=C:/Users/<あなたのユーザー名>/.gcp/sanjo-service-account.json
```

> **重要**: Windows のパス区切りは `\` ですが、Docker に渡す際は `/` (スラッシュ) を使ってください。

### その他の値

| 変数名                           | 説明                                   |
| -------------------------------- | -------------------------------------- |
| `SUPABASE_URL`                   | Supabase プロジェクト URL              |
| `SUPABASE_SERVICE_KEY`           | Supabase service role key              |
| `VERTEX_AI_PROJECT`              | VertexAI API Key の "project_id"       |
| `VERTEX_AI_LOCATION`             | `asia-northeast1`                      |
| `GCS_BUCKET`                     | bucket_name                            |
| `GOOGLE_APPLICATION_CREDENTIALS` | `/run/secrets/gcp-sa.json`（変更不要） |

---

## Step 5: Docker を起動して接続確認する

```powershell
# リポジトリのルートで実行
docker compose up --build
```

起動後、別のターミナルで疎通確認:

```powershell
# GCS接続確認エンドポイント
curl http://localhost:8000/gcs/health
```

または ブラウザで [http://localhost:8000/gcs/health](http://localhost:8000/gcs/health) にアクセス。

以下のようなレスポンスが返れば成功です:

```json
{ "status": "ok", "bucket": "bucket_name", "object_count_sample": 1 }
```

---

## トラブルシューティング

### `invalid volume specification` エラー

```
invalid volume specification: 'C:\Users\...\sanjo-service-account.json:/run/secrets/gcp-sa.json:ro'
```

**原因**: `.env` の `GCP_KEY_PATH` にバックスラッシュ (`\`) が含まれている
**対処**: `.env` を開き、パスのバックスラッシュをスラッシュ (`/`) に置換する

```env
# NG
GCP_KEY_PATH=C:\Users\yourname\.gcp\sanjo-service-account.json

# OK
GCP_KEY_PATH=C:/Users/yourname/.gcp/sanjo-service-account.json
```

---

### `Permission denied` / `403` エラー

**原因**: サービスアカウントに GCS の権限がない
**対処**: GCP コンソールで IAM を確認し、`roles/storage.objectAdmin` または `roles/storage.objectViewer` が付与されているか確認する

---

### `File not found` / `no such file` エラー

**原因**: 鍵ファイルのパスが違う
**対処**: 以下を確認する

```powershell
# ファイルが存在するか確認
Test-Path "$env:USERPROFILE\.gcp\sanjo-service-account.json"
# True と表示されれば OK

# .env の GCP_KEY_PATH と一致しているか確認
Get-Content .env | Select-String "GCP_KEY_PATH"
```

---

### `sanjo-service-account.json` がフォルダになってしまっている

**原因**: JSONファイルを配置する**前に** `docker compose up` を実行すると、Docker が `GCP_KEY_PATH` のパスに自動でディレクトリ（フォルダ）を作成してしまう。その結果、コンテナ内の `/run/secrets/gcp-sa.json` がファイルではなくディレクトリとしてマウントされ、GCS認証に失敗する。

**確認方法**:

```powershell
# Mode が "d-----" (ディレクトリ) になっていたらこのケース
Get-Item "$env:USERPROFILE\.gcp\sanjo-service-account.json" | Select-Object Mode, Name
```

**対処**:

```powershell
# 1. Docker を停止する
docker compose down

# 2. 誤って作られたフォルダを削除する
Remove-Item -Recurse -Force "$env:USERPROFILE\.gcp\sanjo-service-account.json"

# 3. JSONファイルを正しく配置する
Move-Item "$env:USERPROFILE\Downloads\sanjo-hackathon-*.json" "$env:USERPROFILE\.gcp\sanjo-service-account.json"

# 4. ファイルであることを確認する（Mode が "-a----" ならOK）
Get-Item "$env:USERPROFILE\.gcp\sanjo-service-account.json" | Select-Object Mode, Name

# 5. 再度起動する
docker compose up --build
```

> **ポイント**: `docker compose up` は必ず JSON ファイルを配置してから実行すること。

---

### Docker Desktop が WSL2 バックエンドを使っている場合

WSL2 バックエンド使用時、Windowsパスの扱いが異なる場合があります。
その場合は WSL2 ターミナル上で以下を実行してください:

```bash
# WSL2 ターミナル内
mkdir -p ~/.gcp
cp /mnt/c/Users/<あなたのユーザー名>/.gcp/sanjo-service-account.json ~/.gcp/sanjo-service-account.json

# .env の GCP_KEY_PATH を WSL2 パスに変更
GCP_KEY_PATH=/root/.gcp/sanjo-service-account.json
# または
GCP_KEY_PATH=/home/<wslユーザー名>/.gcp/sanjo-service-account.json
```

---

## 確認チェックリスト

- [ ] `C:/Users/<ユーザー名>/.gcp/sanjo-service-account.json` が存在する
- [ ] `.env` の `GCP_KEY_PATH` にスラッシュ (`/`) を使ったパスが設定されている
- [ ] `.env` が `.gitignore` に含まれており、Git にコミットされていない
- [ ] `docker compose up -d --build` が正常に起動する
- [ ] `http://localhost:8000/gcs/health` が `{"status": "ok","bucket":"sanjo-makers-note","object_count_sample":1}` を返す

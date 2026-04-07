# API設計書

**バージョン：** v2.0
**作成日：** 2026/04/07

## システム概要

Chromebookで撮影したものづくり体験の写真・動画を記録し、AIアドバイスを受けながらショート動画とものがたり動画を自動生成するシステム。

主な機能：体験記録の登録、AIアドバイスによる感想改善、写真・動画素材の管理、ショート動画生成（体験ごと）、ものがたり動画生成（年度ごと）

---

## システム処理フロー

```
ユーザー登録
      ↓
体験記録入力
      ↓
AIアドバイス取得
      ↓
記録保存
      ↓
写真・動画アップロード
      ↓
ショート動画生成
      ↓
ものがたり動画生成
```

---

## API一覧

| Method | エンドポイント                              | 説明                |
| ------ | ------------------------------------------- | ------------------- |
| GET    | `/health`                                   | サーバー確認        |
| GET    | `/supabase/health`                          | supabase疎通確認 　 |
| GET    | `/gcs/health`                               | gcs疎通確認         |
| POST   | `/users`                                    | ユーザー登録        |
| GET    | `/users/{user_id}`                          | ユーザー取得        |
| POST   | `/records/advice`                           | AIアドバイス        |
| POST   | `/records`                                  | 記録作成            |
| PUT    | `/records/{record_id}`                      | 記録更新            |
| GET    | `/records`                                  | 記録一覧            |
| GET    | `/records/{record_id}`                      | 記録詳細            |
| POST   | `/records/{record_id}/media`                | 素材登録            |
| GET    | `/records/{record_id}/media`                | 素材取得            |
| POST   | `/records/{record_id}/short-video/generate` | ショート動画生成    |
| GET    | `/records/{record_id}/short-video`          | ショート動画取得    |
| GET    | `/users/{user_id}/long-videos/list`         | ものがたり動画一覧  |
| POST   | `/users/{user_id}/long-videos/generate`     | ものがたり動画作成  |
| GET    | `/users/{user_id}/long-videos`              | ものがたり動画取得  |
| DELETE | `/records/{record_id}`                      | 記録削除（MVP外）   |

---

## 1. システム・ユーザー管理

| Method | エンドポイント     | 説明             |
| ------ | ------------------ | ---------------- |
| GET    | `/health`          | サーバー動作確認 |
| GET    | `/supabase/health` | supabase疎通確認 |
| GET    | `/gcs/health`      | gcs疎通確認      |
| POST   | `/users`           | ユーザー登録     |
| GET    | `/users/{user_id}` | ユーザー情報取得 |

### GET `/health`

**response**

```json
{
  "status": "ok"
}
```

---

### GET `/supabase/health`

**response**

```json
{
  "status": "ok"
}
```

---

### GET `/gcs/health`

**response**

```json
{
  "status": "ok"
}
```

---

### POST `/users`

ユーザー登録

**request**

```json
{
  "display_name": "姫野さゆり",
  "school_grade": 5,
  "class_name": "2"
}
```

**response**

```json
{
  "user_id": "uuid"
}
```

---

### GET `/users/{user_id}`

ユーザー情報取得

**response**

```json
{
  "user_id": "uuid",
  "display_name": "姫野さゆり",
  "school_grade": 5,
  "class_name": "2"
}
```

---

## 2. 体験記録（メイン機能）

| Method | エンドポイント                          | 説明                         |
| ------ | --------------------------------------- | ---------------------------- |
| POST   | `/records/advice`                       | AIから感想改善アドバイス取得 |
| POST   | `/records`                              | 体験記録の保存               |
| PUT    | `/records/{record_id}`                  | 体験記録の更新               |
| GET    | `/records?user_id=xxx&fiscal_year=2025` | 記録一覧取得                 |
| GET    | `/records/{record_id}`                  | 記録詳細取得                 |
| DELETE | `/records/{record_id}`                  | 記録削除（MVP外）            |

### POST `/records/advice`

体験内容入力 → AIにアドバイス依頼 → 文章改善アドバイスを返す

**request**

```json
{
  "activity_name": "和釘づくり",
  "location": "school",
  "location_detail": "三条鍛冶道場",
  "reflection": "たたくのが大変だった",
  "skills": ["たたく・こねる", "熱する"],
  "tags": ["#こだわり派", "#工夫した"]
}
```

**response**

```json
{
  "advice": "和釘づくりで叩く作業の難しさに気づいたのが良いですね。どんな工夫をして形を整えたのかや、完成したときの気持ちを書くと、体験の様子がより伝わる記録になります。"
}
```

---

### POST `/records`

ユーザーが保存ボタンを押す → DB保存 → record_id発行

**request**

```json
{
  "user_id": "uuid",
  "fiscal_year": 2025,
  "activity_date": "2025-06-10",
  "location": "school",
  "location_detail": "三条鍛冶道場",
  "activity_name": "包丁づくり",
  "reflection": "削るのが難しかった",
  "bgm_type": "type1",
  "skill_ids": [1, 2],
  "tag_ids": [1, 3]
}
```

> `fiscal_year` は自動計算に変更（3/17）  
> `location_detail` を追加（3/24）  
> ※入力データのみ。mediaは別途アップロード。

**response**

```json
{
  "record_id": "uuid"
}
```

---

### PUT `/records/{record_id}`

感想を更新できる（タグも更新可にするか検討中）

※動画生成にかかわるものは変更不可（日付・活動名・わざ）

**request**

```json
{
  "reflection": "たたくのが難しかったが工夫してできた。家の柱にさして何か飾りたいな。"
}
```

**response**

```json
{
  "status": "updated"
}
```

---

### GET `/records`

`GET /records?user_id=xxx&fiscal_year=2025`

年度に紐づく記録一覧画面に必要なデータ

**query**

```
user_id
fiscal_year
```

**response**

```json
[
  {
    "record_id": "uuid",
    "activity_name": "包丁づくり",
    "activity_date": "2025-06-10",
    "after_image_url": "url"
  }
]
```

---

### GET `/records/{record_id}`

体験に紐づく記録詳細画面に必要なデータ

**response**

```json
{
  "record_id": "uuid",
  "activity_name": "和釘づくり",
  "activity_date": "2026-06-10",
  "location": "school",
  "location_detail": "三条鍛冶道場",
  "reflection": "たたくのが難しかったが工夫してできた。家の柱にさして何か飾りたいな。",
  "skills": ["たたく・こねる", "熱する"],
  "tags": ["#こだわり派", "#工夫した"],
  "short_video_url": "url",
  "short_video_status": "done"
}
```

---

## 3. メディア管理

| Method | エンドポイント               | 説明                   |
| ------ | ---------------------------- | ---------------------- |
| POST   | `/records/{record_id}/media` | 写真・動画アップロード |
| GET    | `/records/{record_id}/media` | 素材一覧取得           |

対応素材：Before（作業前写真）、Process（作業動画）、After（完成写真）

### POST `/records/{record_id}/media`

写真・動画素材を登録

**request**

```
Content-Type: multipart/form-data

media_type: before
file: before.jpg
```

**response**

```json
{
  "media_id": "uuid"
}
```

---

### GET `/records/{record_id}/media`

体験に紐づく素材一覧取得

**response**

```json
[
  {
    "media_type": "before",
    "gcs_path": "url",
    "thumbnail_url": "image_url"
  }
]
```

---

## 4. 動画生成

### ショート動画

| Method | エンドポイント                              | 説明                  |
| ------ | ------------------------------------------- | --------------------- |
| POST   | `/records/{record_id}/short-video/generate` | ショート動画生成開始  |
| GET    | `/records/{record_id}/short-video`          | 動画URLと生成状態取得 |

### POST `/records/{record_id}/short-video/generate`

記録からショート動画を生成

**request** なし

**response**

```json
{
  "status": "processing"
}
```

---

### GET `/records/{record_id}/short-video`

動画生成状態確認

**response**

```json
{
  "status": "done",
  "video_url": "url"
}
```

---

### ものがたり動画

| Method | エンドポイント                                  | 説明                   |
| ------ | ----------------------------------------------- | ---------------------- |
| GET    | `/users/{user_id}/long-videos/list`             | ものがたり一覧取得     |
| POST   | `/users/{user_id}/long-videos/generate`         | ものがたり動画生成開始 |
| GET    | `/users/{user_id}/long-videos?fiscal_year=2025` | 年度動画とデータ取得   |

### GET `/users/{user_id}/long-videos/list`

そのユーザーのものがたり動画一覧取得

**response**

```json
{
  "fiscal_year": 2025,
  "thumbnail_url": "url",
  "status": "done",
  "total_experiences": 5
}
```

---

### POST `/users/{user_id}/long-videos/generate`

そのユーザーの対象の1年間のショート動画を結合

**request**

```json
{
  "fiscal_year": 2025
}
```

**response**

```json
{
  "status": "processing"
}
```

---

### GET `/users/{user_id}/long-videos`

`GET /users/{user_id}/long-videos?fiscal_year=2025`

ものがたり詳細画面（ユーザーの対象年度の動画と集計データ）

**query**

```
fiscal_year
```

**response**

```json
{
  "status": "done",
  "video_url": "url",
  "fiscal_year": 2025,
  "location_counts": {
    "school": 3,
    "local": 2,
    "home": 1,
    "total": 6
  },
  "top_skills": ["たたく・こねる", "切る", "削る・磨く"],
  "top_tags": ["#工夫した", "#自信作", "#一緒にやった"]
}
```

> `location_counts`：場所別体験数・合計（recordsから計算）  
> `top_skills` / `top_tags`：上位3つ

---

## システム処理の流れ

```
記録入力
  ↓
AIアドバイス
  ↓
記録保存
  ↓
素材アップロード
  ↓
ショート動画生成
  ↓
ものがたり動画生成
```

### メディアからffmpegで動画生成するフロー

```
① POST /records/{record_id}/media
   フロントからファイル受信
         ↓
② バックエンドがGCSに保存
   gcs_pathをDBに保存
         ↓
③ POST /records/{record_id}/short-video/generate
         ↓
④ バックエンドがDBからgcs_pathを取得
   GCSからファイルをダウンロード
         ↓
⑤ ffmpegで動画生成
         ↓
⑥ 完成動画をGCSに保存
   video_urlをDBに保存
```

> **②と④の間でDBがつなぎ役になります。**  
> ffmpegはGCSのURLを直接読めないため、④で一度ローカル（サーバー上）にダウンロードしてからffmpegに渡す必要があります。

# DB設計書 v2.1

---

## ER図

```mermaid
erDiagram
  users ||--o{ records : "owns"
  users ||--o{ long_videos : "uploads"
  records ||--o{ media : "contains"
  records ||--o{ short_videos : "generates"
  records ||--o{ record_tags : "has"
  tags ||--o{ record_tags : "categorizes"
  records ||--o{ record_skills : "demonstrates"
  skills ||--o{ record_skills : "classifies"

  users {
    UUID user_id PK
    VARCHAR display_name
    INT school_grade
    VARCHAR class_name
    INT entrance_year
    TIMESTAMP created_at
  }

  records {
    UUID record_id PK
    UUID user_id FK
    INT fiscal_year
    DATE activity_date
    ENUM location
    VARCHAR location_detail
    VARCHAR activity_name
    VARCHAR reflection
    ENUM bgm_type
    TIMESTAMP created_at
    TIMESTAMP updated_at
  }

  tags {
    INT tag_id PK
    VARCHAR tag_name
    INT display_order
  }

  record_tags {
    UUID record_id PK,FK
    INT tag_id PK,FK
  }

  skills {
    INT skill_id PK
    VARCHAR skill_name
    INT display_order
  }

  record_skills {
    UUID record_id PK,FK
    INT skill_id PK,FK
  }

  media {
    UUID media_id PK
    UUID record_id FK
    ENUM media_type
    TEXT gcs_path
    TEXT thumbnail_url
    TIMESTAMP created_at
  }

  short_videos {
    UUID short_video_id PK
    UUID record_id FK
    TEXT gcs_path
    ENUM status
    TEXT error_message
    TIMESTAMP created_at
    TIMESTAMP updated_at
  }

  long_videos {
    UUID long_video_id PK
    UUID user_id FK
    INT fiscal_year
    TEXT gcs_path
    TEXT thumbnail_url
    ENUM status
    TEXT error_message
    TIMESTAMP created_at
    TIMESTAMP updated_at
  }
```

---

## users（ユーザー）

| カラム        | 型          | 説明                 |
| ------------- | ----------- | -------------------- |
| user_id       | UUID（PK）  | ユーザーの一意識別子 |
| display_name  | VARCHAR(50) | 表示名               |
| school_grade  | INT         | 学年                 |
| class_name    | VARCHAR(10) | 組                   |
| entrance_year | INT         | 入学年度             |
| created_at    | TIMESTAMP   | アカウント作成日時   |

---

## records（体験記録）

| カラム          | 型                             | 説明                                        |
| --------------- | ------------------------------ | ------------------------------------------- |
| record_id       | UUID（PK）                     | 体験記録の一意識別子                        |
| user_id         | UUID（FK→users）               | 記録者                                      |
| fiscal_year     | INT                            | 対象年度（例：2025 = 2025年4月〜2026年3月） |
| activity_date   | DATE                           | 体験日                                      |
| location        | ENUM(school,local,home)        | 場所（学校 / 地域 / 家庭）                  |
| location_detail | VARCHAR(30)                    | 地域の詳細（企業・施設・イベント）3/24追加  |
| activity_name   | VARCHAR(15)                    | 活動名                                      |
| reflection      | VARCHAR(200) / NULL            | 感想                                        |
| bgm_type        | ENUM(none,bgm1,bgm2,bgm3,bgm4) | 選択されたBGM（なし/元気/集中/伝統/達成）   |
| created_at      | TIMESTAMP                      | 登録日時                                    |
| updated_at      | TIMESTAMP                      | 更新日時                                    |

---

## skills（つかった技）

| カラム        | 型          | 説明             |
| ------------- | ----------- | ---------------- |
| skill_id      | INT（PK）   | 技ID             |
| skill_name    | VARCHAR(20) | 技名（例：切る） |
| display_order | INT         | UI表示順         |

---

## record_skills（体験 × 技）

| カラム    | 型                     | 説明   |
| --------- | ---------------------- | ------ |
| record_id | UUID（PK, FK→records） | 体験ID |
| skill_id  | INT（PK, FK→skills）   | 技ID   |

> 1つの体験で複数の技を登録でき、データ上の重複を防ぐ

---

## tags（振り返りタグ）

| カラム        | 型          | 説明                    |
| ------------- | ----------- | ----------------------- |
| tag_id        | INT（PK）   | タグID                  |
| tag_name      | VARCHAR(20) | タグ名（例：#工夫した） |
| display_order | INT         | UI表示順                |

---

## record_tags（体験 × タグ）

| カラム    | 型                     | 説明   |
| --------- | ---------------------- | ------ |
| record_id | UUID（PK, FK→records） | 体験ID |
| tag_id    | INT（PK, FK→tags）     | タグID |

> 1つの体験で複数タグを登録でき、データ上の重複を防ぐ

---

## media（アップロード素材）

| カラム        | 型                         | 説明          |
| ------------- | -------------------------- | ------------- |
| media_id      | UUID（PK）                 | メディアID    |
| record_id     | UUID（FK→records）         | 体験ID        |
| media_type    | ENUM(before,process,after) | 素材種類      |
| gcs_path      | TEXT                       | GCS保存パス   |
| thumbnail_url | TEXT / NULL                | サムネイルURL |
| created_at    | TIMESTAMP                  | 作成日時      |

---

## short_videos（体験ショート動画）

| カラム         | 型                                   | 説明           |
| -------------- | ------------------------------------ | -------------- |
| short_video_id | UUID（PK）                           | ショート動画ID |
| record_id      | UUID（FK→records, UNIQUE）           | 体験ID         |
| gcs_path       | TEXT / NULL                          | 動画保存パス   |
| status         | ENUM(pending,processing,done,failed) | 生成状態       |
| error_message  | TEXT / NULL                          | エラー内容     |
| created_at     | TIMESTAMP                            | 作成日時       |
| updated_at     | TIMESTAMP                            | 更新日時       |

---

## long_videos（ものがたり動画）

| カラム        | 型                                   | 説明             |
| ------------- | ------------------------------------ | ---------------- |
| long_video_id | UUID（PK）                           | ものがたり動画ID |
| user_id       | UUID（FK→users）                     | ユーザー         |
| fiscal_year   | INT                                  | 対象年度         |
| gcs_path      | TEXT / NULL                          | 動画保存パス     |
| thumbnail_url | TEXT / NULL                          | サムネイルURL    |
| status        | ENUM(pending,processing,done,failed) | 生成状態         |
| error_message | TEXT / NULL                          | エラー内容       |
| created_at    | TIMESTAMP                            | 作成日時         |
| updated_at    | TIMESTAMP                            | 更新日時         |

---

## このDBでできること

### 体験記録

```
records
```

### 素材アップロード

```
media（before / process / after）
```

### ショート（体験）動画生成

```
media
  ↓
ffmpeg
  ↓
short_videos
```

### ものがたり（年度）動画生成

```
short_videos
WHERE fiscal_year
  ↓
concat
  ↓
long_videos
```

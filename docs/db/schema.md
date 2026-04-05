# DB設計書

## テーブル定義

| テーブル名   | カラム        | 型                                   | 説明                              |
| ------------ | ------------- | ------------------------------------ | --------------------------------- |
| users        | user_id       | UUID（PK）                           | ユーザーの一意識別子              |
| users        | display_name  | VARCHAR(50)                          | 表示名（ニックネーム可）          |
| users        | school_grade  | INT                                  | 学年                              |
| users        | class_name    | VARCHAR(10)                          | 組                                |
| users        | created_at    | TIMESTAMP                            | アカウント作成日時                |
| entries      | entry_id      | UUID（PK）                           | 体験記録の一意識別子              |
| entries      | user_id       | UUID（FK→users）                     | 記録者                            |
| entries      | activity_date | DATE                                 | 体験日                            |
| entries      | location      | ENUM(school,local,home)              | 場所（学校/地域/家庭）            |
| entries      | activity_name | VARCHAR(15)                          | 活動名                            |
| entries      | reflection    | VARCHAR(100)                         | 感想（100文字以内）               |
| entries      | ai_telop      | VARCHAR(30)                          | Geminiが生成したテロップ文        |
| entries      | created_at    | TIMESTAMP                            | 登録日時                          |
| media        | media_id      | UUID（PK）                           | メディアファイルの識別子          |
| media        | entry_id      | UUID（FK→entries）                   | 紐付く体験記録                    |
| media        | gcs_path      | TEXT                                 | GCS上のオブジェクトパス           |
| media        | thumbnail_url | TEXT                                 | サムネイル画像のGCS URL           |
| tags         | tag_id        | UUID（PK）                           | タグの識別子                      |
| tags         | entry_id      | UUID（FK→entries）                   | 紐付く体験記録                    |
| tags         | tag_type      | ENUM(skill,nature)                   | タグ種別（分野タグ/性質タグ）     |
| tags         | tag_value     | VARCHAR(50)                          | タグ値（例：#工夫した）           |
| short_videos | video_id      | UUID（PK）                           | ショート動画の識別子              |
| short_videos | entry_id      | UUID（FK→entries）                   | 紐付く体験記録                    |
| short_videos | gcs_path      | TEXT                                 | ショート動画のGCSパス             |
| short_videos | status        | ENUM(pending,processing,done,failed) | 動画生成ステータス                |
| short_videos | created_at    | TIMESTAMP                            | 生成依頼日時                      |
| long_videos  | video_id      | UUID（PK）                           | ものがたり動画の識別子            |
| long_videos  | user_id       | UUID（FK→users）                     | 対象ユーザー                      |
| long_videos  | period_label  | VARCHAR(20)                          | 対象期間ラベル（例：2025年1学期） |
| long_videos  | gcs_path      | TEXT                                 | 生成動画のGCSパス                 |
| long_videos  | status        | ENUM(pending,processing,done,failed) | 動画生成ステータス                |
| long_videos  | created_at    | TIMESTAMP                            | 生成依頼日時                      |

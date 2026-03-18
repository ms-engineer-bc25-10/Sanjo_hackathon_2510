import os

from google.cloud import storage


def get_gcs_client():
    return storage.Client()


def upload_file(file_bytes: bytes, destination_path: str, content_type: str) -> str:
    """
    GCSにファイルをアップロードしてURLを返す
    destination_path: 例 experiences/exp_001/before.jpg
    """
    bucket_name = os.getenv("GCS_BUCKET")
    client = get_gcs_client()
    bucket = client.bucket(bucket_name)  # バケット取得
    blob = bucket.blob(destination_path)  # 保存するパス
    blob.upload_from_string(
        file_bytes, content_type=content_type
    )  # ファイルアップロード
    blob.make_public()  # 公開URL化
    return blob.public_url

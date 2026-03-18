import sys
sys.path.insert(0, "/app")

from app.services.video_editor import _make_title_clip, _to_clip, _concat_clips
import tempfile, os

with tempfile.TemporaryDirectory() as tmpdir:
    # タイトルクリップ生成テスト
    title = os.path.join(tmpdir, "title.mp4")
    _make_title_clip("三条の鍛冶体験", title)
    print(f"タイトルクリップ生成OK: {os.path.getsize(title)} bytes")

    # クリップ結合テスト（タイトルを2つ並べるだけ）
    out = os.path.join(tmpdir, "out.mp4")
    _concat_clips([title, title], out)
    print(f"結合OK: {os.path.getsize(out)} bytes")

    # コンテナ外に出力をコピー
    import shutil
    shutil.copy(out, "/app/test_output.mp4")
    print("→ /app/test_output.mp4 に出力しました")
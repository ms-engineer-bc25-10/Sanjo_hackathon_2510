import os

import vertexai
from vertexai.generative_models import GenerativeModel


def get_advice(
    activity_name: str,
    location: str,
    reflection: str,
    skills: list[str],
    tags: list[str],
    location_detail: str | None = None,
) -> str:
    vertexai.init(
        project=os.getenv("VERTEX_AI_PROJECT"),
        location=os.getenv("VERTEX_AI_LOCATION"),
    )

    model = GenerativeModel("gemini-2.5-flash")

    skills_text = ", ".join(skills) if skills else "なし"
    tags_text = ", ".join(tags) if tags else "なし"

    # 場所テキストを組み立て
    if location_detail:
        location_text = f"{location}（{location_detail}）"
    else:
        location_text = location

    prompt = f"""
あなたは、新潟県三条市に住む小学生の「ものづくり体験」をサポートする先生です。
さゆりちゃん（小学5年生）に話しかけるように、感想文をよりよくするアドバイスを日本語で作ってください。

必ず守ること：
- 小学4年生までで習う漢字だけを使う
- （ ）を使った読みがなは、見た目が悪くなるので絶対に使わないこと
- やさしい言葉で書く
- 1〜2文で簡潔にする
- 否定的な表現は使わない
- 「〜してみよう」「〜も書くといいね」など、やさしくうながす言い方にする

アドバイスの内容：
- 工夫したところ
- 楽しかったことやむずかしかったこと
- 学んだことや気づいたこと
のどれか1つ以上が入るようにする

体験記録：
- 活動名: {activity_name}
- 活動場所: {location_text}
- つかったわざ: {skills_text}
- タグ: {tags_text}
- 感想: {reflection}

アドバイス：
"""

    response = model.generate_content(prompt)
    return (response.text or "").strip()

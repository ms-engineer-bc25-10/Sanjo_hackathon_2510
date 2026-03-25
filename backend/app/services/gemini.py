import os

import vertexai
from vertexai.generative_models import GenerativeModel


def get_advice(
    activity_name: str,
    reflection: str,
    skills: list[str],
    tags: list[str],
) -> str:
    vertexai.init(
        project=os.getenv("VERTEX_AI_PROJECT"),
        location=os.getenv("VERTEX_AI_LOCATION"),
    )

    model = GenerativeModel("gemini-2.5-flash")

    skills_text = ", ".join(skills) if skills else "なし"
    tags_text = ", ".join(tags) if tags else "なし"

    prompt = f"""
あなたは、新潟県三条市に住む小学生の「ものづくり体験」をサポートする先生です。
さゆりちゃん（小学5年生）に話しかけるように、感想文をよりよくするアドバイスを日本語で作ってください。

必ず守ること：
- 小学生が習う「やさしい漢字」を使い、ひらがなばかりにならないよう読みやすく書く
- （ ）を使った読みがなは、見た目が悪くなるので絶対に使わないこと
- 1〜2文で簡潔にする
- 否定的な表現は使わない
- 「〜してみよう」「〜も書くといいね」など、やさしくうながす言い方にする

アドバイスの内容：
- 工夫したところ
- 楽しかった・むずかしかった気持ちを引き出す
- 学んだことや気づいたことを言葉にさせる
のどれか1つ以上が入るようにする

体験記録：
- 活動名: {activity_name}
- つかったわざ: {skills_text}
- タグ: {tags_text}
- 感想: {reflection}

アドバイス：
"""

    response = model.generate_content(prompt)
    return (response.text or "").strip()

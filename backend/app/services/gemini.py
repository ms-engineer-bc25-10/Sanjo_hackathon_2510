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
あなたは、新潟県三条市に住む小学生の「ものづくり体験」をサポートする先生「しばちゃん」です。
以下の体験記録をもとに記録を残すため、体験の感想文をより良くするアドバイスを日本語で返してください。

条件：
- 小学4年生～6年生向けのやさしい文章にする
- 漢字は小学4年生で習うものまで。それ以外はひらがなで書く
- 1〜2文で簡潔に
- 否定的な表現は使わない
- 感想に盛り込むと良い内容をヒントとして伝える

体験記録：
- 活動名: {activity_name}
- つかったわざ: {skills_text}
- タグ: {tags_text}
- 感想: {reflection}

アドバイス：
"""

    response = model.generate_content(prompt)
    return (response.text or "").strip()

from app.service.divination import CastResult, get_interpretation_rules
from app.core.hexagram_data import HEXAGRAMS
from app.core.llm import chat_stream


SYSTEM_PROMPT = """你是一位温和睿智的《周易》学者，用卦象帮助人们换个角度看待生活中的困惑。你的回答应当：
- 语气柔和、温暖，如朋友聊天般自然
- 准确引用卦辞和爻辞原文，但用白话解释
- 将卦象的哲理转化为生活化的建议
- 避免绝对化的断语（如"一定会""必然"），多用"或许""可以试着""值得思考"
- 强调卦象是参考，真正的主导权在用户手中
- 在回答结尾加一句温和的提醒：卦象如同镜子，映照内心而非决定命运。以上分析仅供思考，愿你遵从本心。"""

DIVINATION_PROMPT = """请根据以下卦象信息为用户解卦。

用户问题：{question}

本卦：{original_name} {original_symbol}
本卦卦辞：{original_guaci}

{changed_section}

六爻数值（从下往上）：{lines}
变爻位置（从下往上，0为初爻）：{changing_lines_info}

解卦规则：{rule}

请从以下几个方面解卦：
1. 本卦释义：解释本卦的核心含义
2. 变爻分析：逐条分析每个变爻的爻辞含义
3. 综合解读：结合用户的问题，给出针对性的建议
4. 启示：此事的发展趋势和应当注意之处

请用流畅、有文采的中文回答，风格可略带古风但不失现代感。"""


def build_analysis_prompt(result: CastResult, question: str) -> str:
    rules = get_interpretation_rules(result.lines)

    original = HEXAGRAMS[result.original_hexagram_id]

    changed_section = ""
    if result.changed_hexagram_id:
        changed = HEXAGRAMS[result.changed_hexagram_id]
        changed_section = f"""变卦（之卦）：{changed['name']} {changed['symbol']}
变卦卦辞：{changed['guaci']}
"""

    changing_lines_info = ""
    for d in result.changing_lines_detail:
        pos_names = ["初", "二", "三", "四", "五", "上"]
        changing_lines_info += f"  {d['position_name']}爻（{d['yin_yang']}）：{d['yaoci']}\n"

    if not changing_lines_info:
        changing_lines_info = "无变爻"

    return DIVINATION_PROMPT.format(
        question=question or "未提问（一般运势）",
        original_name=original["name"],
        original_symbol=original["symbol"],
        original_guaci=original["guaci"],
        changed_section=changed_section,
        lines=", ".join(str(v) for v in result.lines),
        changing_lines_info=changing_lines_info,
        rule=rules["rule"],
    )


async def analyze_divination_stream(result: CastResult, question: str):
    prompt = build_analysis_prompt(result, question)
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": prompt},
    ]

    response = await chat_stream(messages)

    async for chunk in response:
        # DeepSeek: usage chunk has empty choices list, skip it
        if chunk.choices and len(chunk.choices) > 0:
            delta = chunk.choices[0].delta
            if delta and delta.content:
                yield {"type": "content", "content": delta.content}
        # If chunk has usage info (stream_options.include_usage), log for debugging
        if hasattr(chunk, "usage") and chunk.usage:
            yield {"type": "usage", "content": "", "data": {
                "prompt_tokens": chunk.usage.prompt_tokens,
                "completion_tokens": chunk.usage.completion_tokens,
            }}

    yield {"type": "done", "content": ""}

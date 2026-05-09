import random
from typing import Optional
from dataclasses import dataclass


@dataclass
class CastResult:
    lines: list[int]  # [6,7,8,9,8,7] from bottom to top
    original_hexagram_id: int
    original_hexagram_name: str
    original_hexagram_symbol: str
    original_hexagram_guaci: str
    changed_hexagram_id: Optional[int] = None
    changed_hexagram_name: Optional[str] = None
    changed_hexagram_symbol: Optional[str] = None
    changed_hexagram_guaci: Optional[str] = None
    changing_lines: list[int] = None  # 0-indexed positions
    changing_lines_detail: list[dict] = None

    def __post_init__(self):
        if self.changing_lines is None:
            self.changing_lines = []
        if self.changing_lines_detail is None:
            self.changing_lines_detail = []


def _split_stalks(stalks: int) -> tuple[int, int]:
    """Randomly split stalks into two piles. Left >= 1, right >= 1."""
    left = random.randint(1, stalks - 1)
    right = stalks - left
    return left, right


def generate_one_line(verbose: bool = False) -> dict:
    """
    Simulate the Da Yan divination process to generate one line.
    Three changes produce one line value: 6(old-yin), 7(young-yang), 8(young-yin), 9(old-yang).
    """
    stalks = 49
    steps = []

    for change_num in range(1, 4):
        # 分二: split into two piles
        left, right = _split_stalks(stalks)
        # 挂一: take 1 from right pile
        right -= 1
        # 揲四: modulo 4 (remainder 0 means 4)
        left_rem = left % 4 or 4
        right_rem = right % 4 or 4
        # 归奇: sum of remainders + the hung one
        remainder_sum = left_rem + right_rem + 1

        if verbose:
            steps.append({
                "change": change_num,
                "stalks_before": stalks,
                "left": left + (1 if change_num > 1 else 0),  # approximate
                "right": right + 1,
                "left_rem": left_rem,
                "right_rem": right_rem,
                "remainder": remainder_sum,
            })

        stalks -= remainder_sum

    line_value = stalks // 4  # 6, 7, 8, or 9
    return {"value": line_value, "steps": steps, "remaining": stalks}


def cast_hexagram(verbose: bool = False) -> CastResult:
    """Generate a full hexagram (6 lines) using the Da Yan method."""
    from app.core.hexagram_data import HEXAGRAMS, bits_to_hexagram_id

    lines = []
    all_steps = []

    for i in range(6):
        result = generate_one_line(verbose)
        lines.append(result["value"])
        if verbose:
            all_steps.append(result["steps"])

    # Determine original hexagram
    # Line = 7 or 9 -> yang (1), 6 or 8 -> yin (0)
    original_bits = [1 if v in (7, 9) else 0 for v in lines]
    original_id = bits_to_hexagram_id(original_bits)

    # Determine changing lines (6 -> yang, 9 -> yin)
    changing_lines = [i for i, v in enumerate(lines) if v in (6, 9)]

    # Determine changed hexagram
    changed_bits = original_bits.copy()
    for i in changing_lines:
        changed_bits[i] = 1 - changed_bits[i]  # flip
    changed_id = bits_to_hexagram_id(changed_bits)

    original = HEXAGRAMS[original_id]
    result = CastResult(
        lines=lines,
        original_hexagram_id=original_id,
        original_hexagram_name=original["name"],
        original_hexagram_symbol=original["symbol"],
        original_hexagram_guaci=original["guaci"],
    )

    if changed_id != original_id:
        changed = HEXAGRAMS[changed_id]
        result.changed_hexagram_id = changed_id
        result.changed_hexagram_name = changed["name"]
        result.changed_hexagram_symbol = changed["symbol"]
        result.changed_hexagram_guaci = changed["guaci"]

    result.changing_lines = changing_lines
    result.changing_lines_detail = _get_changing_lines_detail(lines, changing_lines, original, changed_id, HEXAGRAMS)

    return result


def process_lines(lines: list[int]) -> CastResult:
    """Process user-provided 6 line values into a hexagram result (for coin toss etc.)."""
    from app.core.hexagram_data import HEXAGRAMS, bits_to_hexagram_id
    if len(lines) != 6:
        raise ValueError("需要恰好6个爻值")
    for v in lines:
        if v not in (6, 7, 8, 9):
            raise ValueError(f"无效的爻值: {v}，只允许 6, 7, 8, 9")

    # Determine original hexagram
    original_bits = [1 if v in (7, 9) else 0 for v in lines]
    original_id = bits_to_hexagram_id(original_bits)

    changing_lines = [i for i, v in enumerate(lines) if v in (6, 9)]

    changed_bits = original_bits.copy()
    for i in changing_lines:
        changed_bits[i] = 1 - changed_bits[i]
    changed_id = bits_to_hexagram_id(changed_bits)

    original = HEXAGRAMS[original_id]
    result = CastResult(
        lines=lines,
        original_hexagram_id=original_id,
        original_hexagram_name=original["name"],
        original_hexagram_symbol=original["symbol"],
        original_hexagram_guaci=original["guaci"],
    )

    if changed_id != original_id:
        changed = HEXAGRAMS[changed_id]
        result.changed_hexagram_id = changed_id
        result.changed_hexagram_name = changed["name"]
        result.changed_hexagram_symbol = changed["symbol"]
        result.changed_hexagram_guaci = changed["guaci"]

    result.changing_lines = changing_lines
    result.changing_lines_detail = _get_changing_lines_detail(lines, changing_lines, original, changed_id, HEXAGRAMS)

    return result


def _get_changing_lines_detail(
    lines: list[int],
    changing_lines: list[int],
    original: dict,
    changed_id: Optional[int],
    hexagrams: dict,
) -> list[dict]:
    """Get detail for each changing line."""
    detail = []
    for pos in changing_lines:
        line_value = lines[pos]
        detail.append({
            "position": pos,  # 0-indexed
            "position_name": ["初", "二", "三", "四", "五", "上"][pos],
            "value": line_value,
            "yin_yang": "老阴" if line_value == 6 else "老阳",
            "yaoci": original["yaoci"][pos],
        })
    return detail


def get_interpretation_rules(lines: list[int]) -> dict:
    """
    Determine which hexagram text to interpret based on changing lines count.
    Follows Zhu Xi's rules from Yixue Qimeng.
    """
    changing = [i for i, v in enumerate(lines) if v in (6, 9)]
    count = len(changing)

    return {
        "changing_count": count,
        "changing_positions": changing,
        "rule": [
            "以本卦卦辞为主",
            "以本卦变爻爻辞为主",
            "以本卦两变爻爻辞为主，以上爻为主",
            "综合本卦与变卦卦辞判断",
            "以变卦中不变爻爻辞为主，以下爻为主",
            "以变卦中不变爻爻辞为主",
            "乾用九/坤用六，其余以变卦卦辞为主",
        ][min(count, 6)],
    }

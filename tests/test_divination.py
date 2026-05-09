"""Test the Da Yan divination algorithm correctness."""
from app.service.divination import generate_one_line, cast_hexagram, get_interpretation_rules
from app.core.hexagram_data import HEXAGRAMS, bits_to_hexagram_id


def test_single_line_valid_values():
    """Each generated line must be 6, 7, 8, or 9."""
    for _ in range(100):
        result = generate_one_line(verbose=False)
        assert result["value"] in (6, 7, 8, 9), f"Invalid line value: {result['value']}"


def test_first_change_remainder():
    """First change remainder must be 5 or 9."""
    for _ in range(50):
        result = generate_one_line(verbose=True)
        first_rem = result["steps"][0]["remainder"]
        assert first_rem in (5, 9), f"First change remainder: {first_rem}"


def test_second_third_change_remainder():
    """Second and third change remainders must be 4 or 8."""
    for _ in range(50):
        result = generate_one_line(verbose=True)
        for i in (1, 2):
            rem = result["steps"][i]["remainder"]
            assert rem in (4, 8), f"Change {i+1} remainder: {rem}"


def test_cast_hexagram_has_six_lines():
    """A full hexagram cast must have exactly 6 lines."""
    result = cast_hexagram(verbose=False)
    assert len(result.lines) == 6


def test_bits_to_hexagram_id_mapping():
    """Test known bit-pattern to hexagram ID mappings."""
    # 乾: all yang [1,1,1,1,1,1] → ID 1
    assert bits_to_hexagram_id([1, 1, 1, 1, 1, 1]) == 1
    # 坤: all yin [0,0,0,0,0,0] → ID 2
    assert bits_to_hexagram_id([0, 0, 0, 0, 0, 0]) == 2
    # 屯: lower震[1,0,0], upper坎[0,1,0] → [1,0,0,0,1,0] → ID 3
    assert bits_to_hexagram_id([1, 0, 0, 0, 1, 0]) == 3
    # 未济: lower坎[0,1,0], upper离[1,0,1] → [0,1,0,1,0,1] → ID 64
    assert bits_to_hexagram_id([0, 1, 0, 1, 0, 1]) == 64


def test_interpretation_rules():
    """Test interpretation rule determination."""
    # 0 changing lines
    rules = get_interpretation_rules([7, 8, 7, 8, 7, 8])
    assert rules["changing_count"] == 0
    assert "本卦卦辞" in rules["rule"]

    # 1 changing line
    rules = get_interpretation_rules([6, 8, 7, 8, 7, 8])
    assert rules["changing_count"] == 1
    assert "本卦变爻爻辞" in rules["rule"]

    # 6 changing lines
    rules = get_interpretation_rules([6, 6, 9, 6, 9, 9])
    assert rules["changing_count"] == 6
    assert "用九" in rules["rule"] or "变卦卦辞" in rules["rule"]


def test_hexagram_data_has_64_entries():
    """Must have complete 64 hexagram data."""
    assert len(HEXAGRAMS) == 64
    for i in range(1, 65):
        assert i in HEXAGRAMS, f"Missing hexagram {i}"
        h = HEXAGRAMS[i]
        assert len(h["yaoci"]) == 6, f"Hexagram {i} missing yao ci"
        assert h["guaci"], f"Hexagram {i} missing gua ci"

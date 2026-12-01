"""Merkle con separación de dominios; un nodo impar asciende (no se duplica)."""
from .codec import H


def leaf(value: str) -> str:
    return H(b"\x00", value.encode())


def _node(left: str, right: str) -> str:
    return H(b"\x01", bytes.fromhex(left), bytes.fromhex(right))


def root(values: list[str], empty_tag: str = "") -> str:
    if not values:
        return H(b"\x02", empty_tag.encode())
    level = [leaf(v) for v in values]
    while len(level) > 1:
        level = [_node(level[i], level[i + 1]) if i + 1 < len(level) else level[i]
                 for i in range(0, len(level), 2)]
    return level[0]


def proof(values: list[str], index: int) -> list[list[str]]:
    level, path = [leaf(v) for v in values], []
    while len(level) > 1:
        sibling = index ^ 1
        if sibling < len(level):
            path.append(["L" if sibling < index else "R", level[sibling]])
        level = [_node(level[i], level[i + 1]) if i + 1 < len(level) else level[i]
                 for i in range(0, len(level), 2)]
        index //= 2
    return path


def climb(value: str, path: list) -> str:
    current = leaf(value)
    for side, sibling in path:
        current = _node(sibling, current) if side == "L" else _node(current, sibling)
    return current

"""Vercel ASGI entrypoint for LATAM AEGIS-X.

The package uses a src/ layout. Add that directory explicitly so the
service can import its application independently of the repository root.
"""

from __future__ import annotations

import sys
from pathlib import Path

_SRC = Path(__file__).resolve().parent / "src"
_src_string = str(_SRC)
if _src_string not in sys.path:
    sys.path.insert(0, _src_string)

from latam_aegis.api import create_app  # noqa: E402

app = create_app()

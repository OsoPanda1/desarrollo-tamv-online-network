"""federations.py - roster canónico de las siete federaciones TAMV.

Fuente única en el repositorio: `docs/architecture/federation-reconciliation.md` §1,
materializado en `data/seed/hcu-federation-model.json`. Los identificadores coinciden
uno a uno con los dominios HCU canónicos para que no existan dos taxonomías paralelas.

Alcance: este módulo declara los siete dominios de gobernanza y su validación. No
afirma que existan siete redes independientes desplegadas ni que cada dominio tenga
validadores reales en producción; eso lo demuestra el arranque con claves activas por
federación (`EngineAPI`), que falla cerrado si alguna queda vacía.
"""
from dataclasses import dataclass


@dataclass(frozen=True)
class Federation:
    id: str
    code: str
    name_es: str
    name_en: str
    description_es: str


FEDERATIONS: tuple[Federation, ...] = (
    Federation(
        id="hcu-fed-identity-trust",
        code="F1",
        name_es="Identidad y confianza",
        name_en="Identity and trust",
        description_es="Identidad, credenciales, recuperación y procedencia verificables.",
    ),
    Federation(
        id="hcu-fed-knowledge-research",
        code="F2",
        name_es="Conocimiento e investigación",
        name_en="Knowledge and research",
        description_es="Fuentes, reproducibilidad, linaje y circulación responsable de evidencia.",
    ),
    Federation(
        id="hcu-fed-governance-accountability",
        code="F3",
        name_es="Gobernanza y responsabilidad",
        name_en="Governance and accountability",
        description_es="Políticas, auditoría, rendición de cuentas y mecanismos de revisión y apelación.",
    ),
    Federation(
        id="hcu-fed-artificial-intelligence",
        code="F4",
        name_es="Inteligencia artificial",
        name_en="Artificial intelligence",
        description_es="Runtime de modelos, evaluación de riesgos y supervisión humana como capacidades diferenciadas.",
    ),
    Federation(
        id="hcu-fed-learning-academia",
        code="F5",
        name_es="Aprendizaje y academia",
        name_en="Learning and academia",
        description_es="Rutas de aprendizaje, evaluación de competencias y materiales formativos.",
    ),
    Federation(
        id="hcu-fed-economy-participation",
        code="F6",
        name_es="Economía y participación",
        name_en="Economy and participation",
        description_es="Participación económica, distribución trazable de valor y sostenibilidad de aportaciones.",
    ),
    Federation(
        id="hcu-fed-place-community",
        code="F7",
        name_es="Territorio y comunidad",
        name_en="Place and community",
        description_es="Datos territoriales y patrimoniales, redes comunitarias y observación espacial.",
    ),
)

CANONICAL_FEDERATION_IDS: tuple[str, ...] = tuple(federation.id for federation in FEDERATIONS)
CANONICAL_FEDERATION_COUNT = len(FEDERATIONS)
assert CANONICAL_FEDERATION_COUNT == 7


def validate_canonical_roster(defined: object) -> list[str]:
    """Exige que la configuración declare exactamente las siete federaciones canónicas.

    Rechazar cualquier otro roster evita que vuelva a existir un estado con tres
    federaciones definidas y cuatro "pendientes": el contrato es siempre 7.
    """
    if not isinstance(defined, list) or not all(isinstance(item, str) and item for item in defined):
        raise ValueError("FEDERATION_ROSTER_INVALID")
    if tuple(defined) != CANONICAL_FEDERATION_IDS:
        raise ValueError("FEDERATION_ROSTER_MUST_MATCH_CANONICAL_SEVEN")
    return list(defined)

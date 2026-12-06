# 05. Gobernanza, identidad, confianza y seguridad

## 1. Principios documentados

La documentación de TAMV destaca separación de identidad, autoridad, política, evidencia y seguridad; privilegio mínimo; límites explícitos; revisión humana en operaciones de mayor riesgo; procedencia; denegación por defecto cuando la política no está disponible; y estados de decisión visibles. Estos son principios de diseño. La aplicación efectiva debe demostrarse por ruta de ejecución y prueba.

## 2. LATAMV v2

Fuente: docs/governance/latamv-v2-specification.md. El documento se identifica como CANON-EOC-TAMV-GOVERNANCE-2026-V2.0, con fecha declarada de emisión 2026-11-25.

El texto propone DEFAULT=DENY y una condición de autorización basada en identidad, autoridad, política, evidencia, seguridad y consenso. La versión del repositorio describe un evaluador local determinista de reglas, con ventanas temporales, denegación por defecto y precedencia de la regla más estricta. La fórmula del contrato incluye consenso; un manuscrito externo usa una fórmula de cinco dimensiones sin consenso. Se conservan como versiones diferentes, no se combinan en una fórmula híbrida.

Límites declarados por las fuentes: no se prueba la firma criptográfica de cada aprobación; metadata de firma puede ser informativa; no se verifica control de claves DID, pruebas ZK ni un registro autenticado completo de stakeholders; el consenso puede reducirse a contar aprobaciones; BookPI no queda demostrado como ledger operativo completo; CDV es parcial; R-DNA figura como catálogo demostrativo; Negotiator no demuestra negociación ejecutada; pasaporte soberano y ZK no se reportan como implementados en el corte.

## 3. CROWN, política y decisiones de agentes

CROWN/Inspector se usa en diferentes documentos para describir un mecanismo de gobierno, evaluación y control con decisiones como permitir, reparar, degradar, rechazar o escalar según la especificación de cada módulo. No se puede afirmar que una ruta quede gobernada por CROWN sin identificar la invocación real, la fuente de política, la versión y las pruebas negativas.

El sobre objetivo de una acción de riesgo debería registrar:
- principal, agente y versión;
- propósito, acción, recurso y destinatario;
- valor o límites, red y contrato cuando aplique;
- ámbito y versión de la política;
- expiración, nonce y referencia de revocación;
- digest canónico del payload exacto;
- firma/key ID y aprobación humana cuando sean obligatorias;
- código de decisión, trace ID y resultado de ejecución.

Si cambia el destinatario, importe, recurso, red o parámetro después de la aprobación, debe invalidarse la autorización. Esto es un requisito de arquitectura y debe comprobarse en cada flujo que lo declare.

## 4. LGS y ClaimGuard

LGS/ClaimGuard se documentan como controles que relacionan las afirmaciones publicadas con fuentes y estados de evidencia. El resultado sólo puede significar que se ejecutó la política concreta configurada; no equivale a certificación científica, auditoría externa o conformidad legal. Las etiquetas de la interfaz deben tener una definición estable y enlazar a la evidencia correspondiente.

## 5. TAMV Pass

docs/security/TAMV-PASS-ARCHITECTURE.md describe una fase inicial de intercambio de sesión Better Auth por JWT RS256 corto (hasta 180 segundos), limitado a audiencia y scopes autorizados, y desactivado por defecto mientras falten gates. Hay que separar:
- autenticación de una cuenta;
- autorización de una operación en un servicio;
- firma de un artefacto;
- prueba de posesión de clave;
- identidad civil o afiliación institucional.

La firma JWT no concede permisos globales. Cada consumidor debe validar issuer, audience, algoritmo, expiración y scope, y seguir aplicando permisos locales, ownership y revocación.

## 6. Identificadores y credenciales

| Instrumento | Uso correcto | No implica por sí solo |
|---|---|---|
| ORCID | Identificador de investigador y flujo de acceso OAuth. | Afiliación laboral, revisión por pares o titularidad automática de cada trabajo. |
| ISNI | Identificador de identidad pública. | Correspondencia verificada con cualquier persona, organización o depósito mencionado. |
| TAMV ID | Registro de identidad local descrito en la aplicación institucional. | Sustitución de ORCID, ISNI, DOI o identidad gubernamental. |
| DOI | Identificador persistente para un objeto registrado. | Calidad, peer review, autoría exacta, titularidad o licencia de reutilización. |
| ROR | Identificador de organización de investigación. | Existencia de un ID para un borrador o registro no emitido. |
| DID / VC | Modelos de identificadores y credenciales verificables. | Veracidad semántica ni despliegue de un resolver o issuer TAMV. |
| Email | Atributo de contacto/autenticación conforme al servicio. | Llave global para unir cuentas de distintos emisores. |

La aplicación institucional describe registros TAMV ID y ORCID OAuth; un ORCID introducido manualmente se clasifica como declarado, no verificado. El sitio estático incluye un ROR record draft, que debe seguir rotulado como borrador hasta confirmación en ROR.

## 7. Conflicto de atribución DOI

Atribución verificada contra el perfil ORCID del autor (`0009-0008-5050-1539`, declarado titular de los DOI de su listado): el identificador 10.5281/zenodo.19436662 corresponde a «Compendium of Technological Sovereignty: The TAMV MD-X4 Heptafederated Kernel» (informe). La evaluación pública de consistencia conceptual de Isabella corresponde a 10.5281/zenodo.20606360, con versión 10.5281/zenodo.20606361. Las atribuciones anteriores a Atlas y a TAMV Paradigm & RDM Digital Hub no coinciden con el perfil y deben corregirse en las fuentes internas. Estado: **RESUELTO por el perfil ORCID; la verificación externa en Zenodo sigue pendiente**.

## 8. Privacidad, consentimiento y derechos

La documentación destaca minimización de datos, perfiles privados por defecto, consentimiento para publicación, límites de exposición y revisión de la retención. Un hash de dato personal no es automáticamente anónimo si permite correlación o ataques de diccionario. Las cadenas de auditoría no deben bloquear derechos de acceso, rectificación o supresión sin análisis de la jurisdicción y del tratamiento.

**[NO CONSTA EN FUENTES]** una auditoría jurídica integral de todos los sistemas, certificación general de cumplimiento, aprobación ética de todos los estudios o una evaluación de impacto de privacidad completa para cada subproyecto.

## 9. Criptografía y clases de garantía

- SHA-256/SHA-512: hash o digest, no firma.
- Ed25519: firma asimétrica referenciada en contratos MSR/TPVA; confianza condicionada por la gestión de claves y la política que valida la clave.
- RSA/RS256: firma de los JWT de TAMV Pass según su especificación.
- Merkle tree y prueba de inclusión: muestran pertenencia a una raíz concreta, no que la raíz esté anclada fuera del sistema.
- RFC 3161: estándar de protocolo de sellado de tiempo; el contrato MSR enumera el anclaje externo como pendiente.
- ML-KEM: encapsulación de claves; no cifra por sí solo un archivo documental.
- ML-DSA y SLH-DSA: estándares de firma poscuántica. Mencionarlos no demuestra integración de producción en TAMV.
- Hash, firma, atestación, provenance de build, auditoría y certificación son clases de evidencia diferentes.

## 10. Supply chain y gates

docs/security/release-gates.md describe condiciones de liberación; la checklist no prueba que branch protection o required checks estén activos. Un SBOM enumera componentes según la capacidad del generador, no prueba ausencia de vulnerabilidades. Provenance conecta fuente, proceso y artefacto, no demuestra que el código sea benigno. La certificación externa requiere organismo, alcance, criterio y vigencia identificables.

El historial inmediato registró fallos de CI/CodeQL/SBOM/secret scan sin pasos ejecutados/logs disponibles, por lo que la causa quedó indeterminada. No se debe atribuir a código ni a infraestructura sin obtener evidencia operativa.

## 11. Riesgos abiertos

- Migración 0008 y webhook/CLA sin aplicación o aceptación verificadas en el corte referido por los gates.
- Migraciones MSR sin prueba de aplicación en el entorno objetivo.
- Integración OIDC completa y aislamiento multi-tenant pendientes.
- Checkpoints locales sin testigos independientes ni anclaje externo.
- Nombre de archivo .env en un repositorio relacionado LITLE visto en inventario anterior: riesgo de revisión, no prueba de que hubiera secretos reales.
- Correspondencia HCU ↔ siete áreas sin resolver.
- Licencias de repositorio, librerías, fuentes, logos y assets no revisadas universalmente.

Cada riesgo sólo cambia de estado cuando exista evidencia reproducible ligada a commit, ambiente y responsable.

## 12. Modelo de amenazas mínimo

La seguridad de TAMV debe evaluarse contra activos y adversarios concretos, no contra una lista genérica de buenas prácticas. Un modelo inicial:

| Activo | Amenaza principal | Control esperado | Evidencia de que existe |
|---|---|---|---|
| Sesión de usuario | Robo de cookie/token, fijación de sesión | Cookies `HttpOnly`/`Secure`/`SameSite`, rotación, expiración, CSRF | Configuración y prueba de sesión |
| Identidad federada | Suplantación de issuer, replay, audiencia incorrecta | Validar issuer, audience, firma, `exp`, `nonce`/`state`, PKCE | Pruebas negativas de token inválido |
| Tokens ORCID | Fuga de refresh/access token | Cifrado en reposo, clave fuera del repo, revocación | Prueba de cifrado y borrado |
| Recibos MSR | Manipulación de payload o reemplazo de clave | Canonicalización, firma Ed25519, política de claves | Verificación con clave no aceptada |
| Checkpoints | Root local presentado como anclaje externo | Etiquetar “local”, testigo independiente cuando exista | Prueba de inclusión y límite declarado |
| Base de datos | Acceso no autorizado, inyección | Consultas parametrizadas, RLS/tenant, mínimo privilegio | Pruebas de aislamiento |
| Secretos | Commit accidental, logs verbosos | `.gitignore`, escaneo, rotación, secret manager | Resultado de escaneo y política |
| Contribuciones | Código malicioso, licencia incompatible | Revisión, sandbox, licencia, provenance | Registro de revisión |
| Contenido de terceros | Derechos, privacidad, datos personales | Revisión de licencia/consentimiento | Ficha de fuente con licencia |

Un control “esperado” no es un control “implementado”. La tabla obliga a llenar la última columna con evidencia, no con intención.

## 13. Clases de identidad y qué autoriza cada una

| Clase | Qué prueba | Qué no prueba | Dónde se usa |
|---|---|---|---|
| Sesión local (Better Auth) | Control de una cuenta en este runtime | Identidad civil ni afiliación | Núcleo comunitario |
| JWT de servicio (TAMV Pass) | Autorización acotada a audiencia/scopes y corta duración | Permisos globales ni posesión de clave privada | Intercambio entre servicios |
| OAuth ORCID | Autorización del titular ante ORCID para `/authenticate` | Empleo, publicación o titularidad de cada obra | Perfil de investigación |
| Firma Ed25519 de recibo | Integridad y origen respecto de una clave aceptada | Verdad del contenido ni competencia del firmante | MSR/TPVA |
| Credencial verificable (VC) | Afirmación firmada por un issuer | Que el issuer sea confiable o la afirmación correcta | Modelo futuro |
| DOI | Registro persistente de un objeto | Calidad, peer review o licencia | Bibliografía |
| ORCID iD manual | Forma válida de un identificador | Titularidad | Perfil declarado |

La regla es: **cada operación declara qué clase de identidad exige** y valida exactamente esa, sin sustituirla por email, nombre o pertenencia a un repositorio.

## 14. Gestión de claves y ciclo de vida

Las firmas y el cifrado sólo valen lo que valen sus claves. El proyecto debe documentar, por cada clave:

1. **Generación:** algoritmo, entropía y entorno; nunca en el repositorio.
2. **Almacenamiento:** gestor de secretos, cifrado en reposo, separación por entorno.
3. **Distribución:** a quién se entrega la clave pública y por qué canal.
4. **Uso:** qué firma/descifra y con qué política.
5. **Rotación:** frecuencia, convivencia de claves y migración.
6. **Revocación:** cómo se invalida y cómo se detectan usos posteriores.
7. **Destrucción:** borrado seguro al retirar una clave.
8. **Auditoría:** registro de uso sin exponer el material secreto.

La clave `ORCID_TOKEN_ENCRYPTION_KEY` es un ejemplo: su valor no se imprime, no se commitea y se configura por entorno. Si se pierde, los tokens cifrados no se pueden descifrar; si se filtra, deben rotarse y revocarse los vínculos afectados.

## 15. Criterios de cierre del capítulo

- [ ] Cada clase de identidad tiene una tabla de qué prueba y qué no.
- [ ] Las rutas de riesgo declaran la identidad y la política que aplican.
- [ ] Las claves tienen procedimiento de generación, rotación y revocación.
- [ ] Los tokens de terceros se cifran en reposo y se borran al revocar.
- [ ] Existen pruebas negativas de autorización, no sólo caminos felices.
- [ ] Los riesgos abiertos tienen responsable, fecha y condición de cierre.
- [ ] Ninguna etiqueta “verificado” se aplica a un identificador introducido a mano.

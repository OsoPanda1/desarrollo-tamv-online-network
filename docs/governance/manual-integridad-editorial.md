# Manual de integridad editorial de TAMV Open Science

**Estado:** borrador de diseño, fecha de corte 2026-12-05.
**Autor del diseño:** Edwin Oswaldo Castillo Trejo (Anubis Villaseñor), con redacción asistida.
**Alcance:** procedencia, filtros editoriales, custodia de claves, flujos, API conceptual y planes de emergencia del componente de publicaciones de TAMV.

> **Límite de este documento.** Describe el diseño objetivo. Lo que ya existe en el repositorio se señala como *implementado*; lo que depende de proveedores externos, decisiones del comité o asesoría jurídica se señala como *pendiente*. Ninguna sección autoriza a publicar, anclar o firmar en producción.

---

## 1. Filosofía y principios

TAMV Open Science prueba la **procedencia** y la **integridad** de cada publicación. No certifica que su contenido sea verdadero ni de calidad absoluta; esa valoración corresponde a la revisión por pares.

**El sistema garantiza:**

- Qué versión de un archivo existía en una fecha dada, con una raíz anclada en tres testigos independientes (cuando el anclaje esté operativo).
- Que un archivo no cambió desde su firma.
- Qué decisiones editoriales se tomaron, quién las respaldó y en qué orden.

**El sistema no garantiza:**

- Que el contenido sea verdadero o de calidad. Eso lo decide la revisión por pares.
- Que nadie copie el contenido fuera de la plataforma. Solo se prueba quién publicó una versión primero.
- Una identidad real más allá de la verificación ORCID declarada por el autor.

**Principios:**

1. Rastrear documentos y decisiones, no personas lectoras.
2. Minimizar: solo se registra lo necesario para la integridad.
3. Verificación pública, sin necesidad de cuenta.
4. Ningún dato emocional ni de conducta individual.
5. Toda cifra lleva fecha de corte.
6. El mismo filtro aplica a TAMV que a terceros.

---

## 2. Marco legal y normativo

Todas las normas siguientes quedan **pendientes de revisión por asesoría jurídica** antes de operar. El texto vigente de cada una debe verificarse en su fuente oficial.

| Norma o estándar | Aplica a | Requisito en el sistema | Estado |
|---|---|---|---|
| LFPDPPP y su reglamento (México) | Datos de autores y usuarios | Aviso de privacidad, derechos ARCO, finalidad limitada | Verificar vigencia y autoridad competente |
| GDPR (Unión Europea) | Usuarios o autores en la UE | Base legal, minimización, evaluación de impacto (DPIA) | Pendiente |
| AI Act (Unión Europea) | Cualquier componente de IA | No usar reconocimiento de emociones; documentar riesgo | Pendiente |
| eIDAS (Unión Europea) | Sellos de tiempo | Referencia para sellos cualificados si se opera en la UE | Pendiente |
| RFC 3161 | Sellos de tiempo | Anclaje de la raíz con autoridad de tiempo | Técnico |
| RFC 8785 (JCS) | Manifiestos | Serialización canónica antes del hash | Técnico (implementado en MSR v2) |
| RFC 8032 (Ed25519) | Firmas | Firmas de autor y de plataforma | Técnico (implementado en MSR v2) |
| NIST SP 800-57 y FIPS 140-3 | Claves y HSM | Ciclo de vida de claves y módulo certificado | Técnico |
| ISO/IEC 27001 y 27701 | Seguridad y privacidad | Marco de gestión y auditoría anual | Objetivo |
| COPE | Correcciones y retractaciones | Procedimiento público de retractación | Técnico |
| FAIR y CRediT | Datos y roles de autor | Metadatos reutilizables y declaración de roles | Técnico |
| CC BY 4.0 | Licencia por defecto de la documentación | Licencia explícita en cada publicación | Técnico |

**Regla general:** cuando una norma local y una internacional difieran, aplica la más estricta y se documenta la decisión.

---

## 3. Arquitectura de integridad y anclaje

Cada publicación sigue esta cadena. Cada paso produce un artefacto que cualquiera puede comprobar.

1. **Hash por archivo.** SHA-256 de cada archivo enviado.
2. **Manifiesto canónico.** Hashes y metadatos se serializan con JCS (RFC 8785).
3. **Árbol de Merkle.** La raíz resume el manifiesto. Una prueba de pertenencia basta para verificar un archivo sin descargar los demás. *Implementado en `lib/msr/v2/merkle.ts` y `lib/msr/v2/checkpoints.ts`.*
4. **Firmas Ed25519.** El autor firma con una clave vinculada a su ORCID verificado. La plataforma firma con una clave custodiada en HSM (sección 4). *Firmas implementadas en `lib/msr/v2/crypto.ts`; vinculación ORCID y HSM pendientes.*
5. **Encadenamiento.** Cada versión incluye el hash de la versión anterior. Nada se borra; las correcciones se agregan.
6. **Raíz diaria.** Las raíces de los lotes del día forman una raíz diaria.
7. **Anclaje triple.** La raíz diaria se ancla en tres testigos independientes (ver abajo). *Pendiente en su totalidad.*

**Anclaje triple:**

- **RFC 3161 (autoridad de sellado de tiempo).** Un tercero firma la fecha y la raíz. Es el testigo institucional.
- **OpenTimestamps.** La raíz queda registrada en la cadena de Bitcoin. Se verifica sin confiar en ningún operador, incluido TAMV.
- **Zenodo (depósito de la raíz).** La raíz se publica como registro con DOI. Es un testigo público, citable y fuera de la infraestructura de TAMV.

El anclaje prueba **existencia en una fecha**. No prueba que el contenido sea verdadero ni que el autor sea quien dice ser.

**Verificación pública:** cualquier persona comprueba el hash del archivo, la prueba de Merkle, la firma y los tres sellos, sin cuenta.

**Nota de estado:** `lib/msr/v2/index.ts` ya declara que los testigos reales, el anclaje externo y ML-DSA/SLH-DSA no están implementados. Este manual no cambia esa declaración.

---

## 4. Custodia de claves, HSM y comité

**Principio:** ninguna persona conoce ni exporta la clave privada de la plataforma. Solo se usan operaciones de firma dentro del HSM.

**HSM:**

- Módulo certificado FIPS 140-3 (nivel 3 cuando sea posible), en dos ubicaciones geográficas.
- Respaldo cifrado, con la clave de respaldo dividida en partes (secreto compartido de Shamir).
- Rotación programada de claves y registro de cada operación.

**Comité de custodia:**

- Cinco miembros independientes. Ninguno puede ser autor o revisor de un caso que decida.
- Quórum 3 de 5 para: rotar o revocar claves, activar un plan de emergencia, cambiar una política de firma o recuperar un respaldo.
- Ningún miembro, incluido el fundador, tiene quórum por sí solo.

**Reglas de acceso:**

1. Uso rutinario: el sistema firma según política publicada, sin intervención del comité.
2. Uso excepcional: requiere doble control (cuatro ojos), un motivo registrado y un plazo máximo de uso.
3. Cada acción del comité se registra en el libro BookPI, con fecha, participantes y motivo.
4. Las decisiones del comité se publican en forma resumida, sin datos personales.

**Revocación:** una clave comprometida deja de firmar de inmediato. Las firmas anteriores se marcan con la fecha del incidente y se re-sellan con la clave nueva.

**Pendiente:** elegir proveedor (HSM propio o servicio gestionado con certificación FIPS 140-3) y constituir el comité.

---

## 5. Flujo de envío y filtros de calidad

**Flujo:**

1. **Borrador.** El autor sube archivos y metadatos. Nada es público.
2. **Envío.** Se firma el manifiesto y se registra la primera versión en BookPI.
3. **Filtros automáticos.** Verifican forma, no calidad (tabla abajo).
4. **Revisión editorial.** Un editor humano decide si el trabajo entra al proceso de pares.
5. **Revisión por pares.** Mínimo dos revisores independientes, sin conflicto declarado.
6. **Decisión.** Aceptar, pedir cambios o rechazar, con motivo publicado.
7. **Publicación.** Se ancla la raíz (sección 3) y el DOI se asigna solo después de la aceptación.
8. **Corrección o retractación.** Nueva versión encadenada, con nota visible. La versión original permanece verificable.

**Filtros:**

| Filtro | Criterio | Quién decide |
|---|---|---|
| F1 Metadatos | Título, autores, fecha, licencia y tipo completos | Automático |
| F2 Identidad | ORCID verificado y firma vinculada | Automático; revisión si falla |
| F3 Conflictos | Declaración de intereses presente | Automático; el editor valida |
| F4 Similitud | Huella de texto frente al corpus; marca duplicados | Editor humano; nunca rechazo automático |
| F5 Datos y código | Disponibilidad declarada o justificación | Editor |
| F6 Ética | Aprobación de comité o exención declarada si hay personas | Editor y comité ético |
| F7 Pares | Dos revisiones independientes con criterios públicos | Revisores y editor |

**Regla:** ningún filtro automático rechaza un trabajo por sí solo. Cada rechazo tiene un humano responsable y un motivo visible.

---

## 6. Blueprint de API nativa

La API vive bajo `/api/v1`. Todo lo público se puede leer sin cuenta; toda escritura exige autenticación y firma.

**Autenticación:** sesión para usuarios; tokens de integrador con alcance limitado; firma Ed25519 del autor en cada envío. Ningún endpoint devuelve datos de lectores.

| Método y ruta | Propósito | Acceso | Riesgo |
|---|---|---|---|
| POST /v1/submissions | Crear borrador | Autor | Bajo |
| PUT /v1/submissions/{id}/files | Subir archivo; responde su SHA-256 | Autor | Bajo |
| POST /v1/submissions/{id}/versions | Nueva versión encadenada al hash anterior | Autor | Medio |
| POST /v1/submissions/{id}/submit | Firmar manifiesto y enviar | Autor | Medio |
| GET /v1/submissions/{id} | Estado público y decisiones | Público | Bajo |
| GET /v1/records/{id} | Metadatos, raíz y anclajes | Público | Bajo |
| GET /v1/verify/{hash} | Prueba de Merkle y sellos | Público | Bajo |
| GET /v1/ledger/roots | Raíces de BookPI y anclajes | Público | Bajo |
| POST /v1/reviews/{id}/decision | Recomendación del revisor | Revisor asignado | Alto |
| POST /v1/editorial/decisions | Aceptar, pedir cambios o rechazar | Editor | Alto |
| POST /v1/custody/operations | Solicitud al comité de custodia | Comité con quórum | Crítico |
| POST /v1/webhooks | Suscribirse a eventos | Integrador | Medio |

**Eventos de webhook:** `submission.submitted`, `decision.made`, `record.anchored`, `record.corrected`.

**Firma de webhooks:** HMAC-SHA256 sobre marca de tiempo y cuerpo, con ventana de 5 minutos contra repeticiones.

**Estado:** esta tabla es un diseño. Ninguna ruta de la lista existe todavía en `app/api/`.

---

## 7. Interconexión con lo ya implementado en TAMV

| Componente existente | Dónde vive | Uso en este manual | Acción |
|---|---|---|---|
| Recibos, Merkle, checkpoints y firmas Ed25519 | `lib/msr/v2/` | Base criptográfica de la sección 3 | Reutilizar |
| Gobernanza fail-closed y libro de decisiones de Isabella | Repositorio ISABELLA (servicio auxiliar) | Referencia para el libro editorial BookPI | Reutilizar; unificar algoritmo |
| Serialización JCS | `lib/msr/v2/canonical.ts` | Manifiestos canónicos | Reutilizar |
| Registro de capítulos y generador de la enciclopedia | `docs/encyclopedia/` | Versionado de documentos | Conectar hashes a cada capítulo |
| Páginas de enciclopedia y sitemap | `app/` | Vistas públicas de cada registro | Reutilizar |
| Comunidad, foro y perfiles | `lib/collaboration/`, `app/` | Fase posterior | Diseñar después del flujo editorial |

**Inconsistencia a resolver antes de implementar:** los documentos del ecosistema describen BookPI de tres formas distintas: cadena SHA3-512 con JCS, cadena SHA-256 WORM y firma postcuántica ML-DSA-87. Debe elegirse un solo algoritmo por capa (archivos, libro y firmas) y documentarse en la sección 3. MSR v2 hoy usa SHA-256 y Ed25519.

**Regla de migración:** las entradas históricas no se reescriben. Se sellan con el algoritmo original y se agrega una entrada de referencia cruzada con el nuevo.

---

## 8. Planes de emergencia

**Regla general:** nunca se borra un registro publicado. Se corrige con una versión encadenada o se retracta con nota visible. Todo incidente se registra en BookPI y se publica en forma resumida.

| Escenario | Respuesta | Responsable | Plazo |
|---|---|---|---|
| Clave de firma comprometida | Revocar la clave; re-sellar firmas desde la fecha del incidente | Comité con quórum 3 de 5 | 24 horas |
| HSM no disponible | Modo de contingencia: las firmas quedan en cola con sello de tiempo; no se publica nada sin firma | Operaciones | 4 horas |
| Anclaje no responde (RFC 3161 u OpenTimestamps) | Reintentar cada hora; el sello se completa después y el retraso queda documentado | Operaciones | Máximo 72 horas |
| Zenodo no disponible | Publicar la raíz en el repositorio propio y reintentar el depósito | Operaciones | Máximo 72 horas |
| Error grave en un registro publicado | Versión correctiva encadenada y retractación pública | Editor y comité | 5 días hábiles |
| Duplicado o plagio detectado | Marcar, notificar a ambos autores y abrir revisión; sin borrado automático | Editor | 10 días hábiles |
| Solicitud de una autoridad | Verificar fundamento legal, revisión del comité ético, registro en BookPI y entrega del mínimo necesario; notificar al titular salvo prohibición legal | Asesoría jurídica y comité | Según norma aplicable |
| Vulneración de datos personales | Contener; notificar a autoridad y titulares en los plazos legales vigentes (verificar) | Responsable de privacidad | Según norma aplicable |
| Ausencia o incapacidad de un integrante del comité | Sucesión documentada; el quórum se recalcula con los miembros activos | Comité | 30 días |

**Pruebas:** los planes se ejecutan en simulacro al menos dos veces al año, con registro de resultados.

---

## 9. Decisiones pendientes y fuentes

El manual no puede pasar a implementación completa sin cerrar estas decisiones. Las que involucran a varios responsables requieren acuerdo del comité.

- [ ] Proveedor de sellado de tiempo RFC 3161: seleccionar por costo, jurisdicción y política de retención.
- [ ] Proveedor de HSM: propio o gestionado, con certificación FIPS 140-3.
- [ ] Un solo algoritmo de hash y firma por capa. Decidir si ML-DSA-87 entra ahora o en una fase posterior.
- [ ] Constitución del comité de custodia: cinco personas independientes entre sí y del fundador.
- [ ] Revisión jurídica en México y en la Unión Europea, con el texto vigente de cada norma.
- [ ] Primer revisor independiente para las publicaciones de TAMV.
- [ ] Umbrales de similitud y procedimiento de apelación.
- [ ] Política de nombres de archivos y de versiones, para que las rutas no cambien con el tiempo.

**Fuentes:** las normas y estándares de la sección 2 se citan por nombre. Antes de publicar una versión final de este manual, cada referencia debe abrirse y verificarse en su fuente oficial.

---

## Historial

- **2026-12-05:** primera versión integrada al repositorio. Diseño conceptual, filtros y planes de emergencia. Sin implementación de HSM, anclaje ni API nueva.

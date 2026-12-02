# 07. Estado de madurez, límites y glosario maestro

## 7.1 Estados de madurez

### ESPECIFICADO

Existe una definición clara en un contrato o especificación.

### IMPLEMENTADO

Existe una implementación en el commit auditado.

### VALIDADO

Existe evidencia de una prueba, comprobación o ejecución para el alcance indicado.

### INTEGRADO

Existe comunicación entre dos componentes/sistemas bajo un contrato verificable.

### EN PRODUCCIÓN

Existe despliegue comprobado en el entorno objetivo.

### EXTERNO-VERIFICADO

Existe revisión o evidencia independiente atribuible a un tercero.

Estos estados no son acumulativos automáticamente: una implementación puede no estar integrada; una integración puede no estar desplegada; un despliegue puede no tener evaluación externa.

## 7.2.1 Vocabulario de la integración V3/HCU

### Correspondencia candidata

Relación funcional propuesta entre términos de taxonomías diferentes. No debe usarse como equivalencia canónica ni integrarse a contratos sin decisión versionada y aprobada.

### Heptafederación declarativa V3

Taxonomía F01–F07 presentada en el DOCX V3 (identidad, memoria, economía, XR, gobernanza/DAO, cognición, educación/PQC). Se conserva como fuente distinta al mapa canónico del repositorio.

### Perfil HCU `federations-v1`

Modelo sintético con siete dominios, 21 átomos provisionales y 21 relaciones sintéticas. Permite probar cobertura de las siete áreas de referencia, pero no constituye correspondencia validada con los seis dominios del hub histórico ni implica siembra en la base de datos.

### Nivel de verificación operativa

Uno de cinco niveles definidos en el capítulo 11: declarado, implementado, probado, desplegado y verificado externamente. Debe asignarse a una afirmación y alcance concretos, no al proyecto en bloque.

## 7.3 Términos maestros

### TAMV Online Network

Nombre del ecosistema/repositorio principal objeto de esta enciclopedia.

### METAVERSO TAMV

Nombre histórico/identitario usado en materiales del ecosistema.

**Uso recomendado:** tratarlo como denominación conceptual/identitaria, no como prueba de un mundo virtual plenamente desplegado.

### Heptafederado

Arquitectura de siete áreas/federaciones. Los nombres dependen del mapa temporal.

### MD-X4

Referencia histórica y arquitectónica al núcleo/kernel/plataforma de TAMV.

### MD-X5

Aparece junto a MD-X4 en el inventario histórico del hub.

### BookPI

Ledger/registro de evidencia transaccional y procedencia dentro del vocabulario TAMV.

### MSR

Módulo de recibos, ledger y gobernanza de eventos. El repositorio contiene una versión piloto y MSR v2.

### Isabella

Subsistema de IA/orquestación y runtime de modelos de TAMV.

### TINA

Nombre usado en el material histórico para una variante/entorno de Isabella.

### C.R.O.W.N.

Término de gobernanza/control utilizado en materiales TAMV.

**Límite:** no asumir que equivale a un único servicio autónomo desplegado.

### YUN

Marco/término histórico de gobernanza y soberanía.

**Límite:** [NO CONSTA EN FUENTES] evidencia de un servicio separado desplegado en el core actual.

### LATAMV

Catálogo/política de gobernanza y evaluación orientado al contexto latinoamericano.

### HCU

Modelo/observatorio de capacidades, relaciones y simulación exploratoria.

### RDM Digital

Iniciativa territorial vinculada a Real del Monte / Mineral del Monte.

### UTAMV

Línea educativa/académica del ecosistema.

### Método 4L

Método documentado asociado a UTAMV; no debe presentarse automáticamente como acreditación académica o jurídica.

### LITLE

Conjunto de referencias de literatura/evidencia y, en `litle-verified-trust`, una propuesta de capa de confianza.

### VETRA

Nombre presente en el ecosistema institucional/catalogado.

**Límite:** la evidencia del core auditado no demuestra un runtime productivo VETRA.

### Heptafederate Heart

Repositorio catalogado como shell/core workspace heptafederado.

### TAMV Pass

Protocolo propio de intercambio de sesión/token con JWT/JWKS.

### TPVA

Estándar interno de recibos/evidencia con canonicalización y verificación.

### TQAF

Vocabulario interno de evaluación/rigor utilizado por la documentación.

### TRI-E

Mecanismo de arbitraje/revisión mencionado por la documentación de excelencia.

### EOCT

Término con tres definiciones no reconciliadas en la documentación actual.

**Estado:** ABIERTO.

### TIME-UP

Término con dos definiciones no reconciliadas.

**Estado:** ABIERTO.

### FAIR

Principios de datos encontrables, accesibles, interoperables y reutilizables.

### CARE

Principios de gobernanza de datos con énfasis en beneficio colectivo, autoridad, responsabilidad y ética.

### TRUST

Principios para repositorios digitales confiables.

### PROV

Familia W3C de especificaciones para representar procedencia.

### RO-Crate

Especificación para empaquetar datos, software y contexto de investigación.

### SLSA

Marco para procedencia y niveles de seguridad de la cadena de software.

### VC

Modelo W3C de credenciales verificables.

## 7.3 Límite jurídico

La enciclopedia no es opinión legal.

Las fuentes de licenciamiento internas insisten en:

- cadena de titularidad;
- derechos de contribuyentes;
- políticas de marcas;
- revisión de dependencias;
- diferenciación entre código/documentación/datos;
- revisión jurídica por jurisdicción.

No debe utilizarse esta enciclopedia para afirmar constitución jurídica, propiedad exclusiva o licencias comerciales sin documentos vigentes que lo respalden.

## 7.4 Límite científico

Una simulación, un hash, una prueba de software o un benchmark no convierten automáticamente una hipótesis en evidencia científica.

En HCU, la semilla histórica de seis dominios conserva valores declarados como hipótesis. El nuevo perfil `federations-v1` cubre en simulación las siete federaciones canónicas con 21 átomos provisionales y 21 relaciones sintéticas, sin aplicarse a la base de datos. La correspondencia semántica uno a uno entre los seis dominios históricos y las siete federaciones permanece abierta; cobertura operativa del nuevo perfil no significa equivalencia entre modelos.

## 7.5 Límite de producción

La enciclopedia debe preferir:

> “implementado en el commit X”

frente a:

> “operativo en producción”

cuando no exista evidencia de despliegue.

## 7.6 Límite de independencia

Una prueba del propio repositorio es evidencia interna.

No debe llamarse:

- auditoría independiente;
- certificación;
- certificación externa;
- evaluación de tercero

si fue ejecutada por el propio proyecto.

## 7.7 Límite de interoperabilidad

Un repositorio catalogado no comparte por defecto:

- base de datos;
- sesión;
- secretos;
- permisos;
- identidad;
- eventos;
- estado de salud;
- transacciones.

La federación requiere contratos y evidencia.

## 7.8 Glosario editorial de estados

| Término | Debe significar |
|---|---|
| catalogued | registro documental; sin conectividad implícita |
| contracted | interfaz y ownership definidos |
| adapter_implemented | adaptador en código |
| contract_tested | contrato probado |
| verified | integración verificada para el alcance declarado |
| prototype | diseño o implementación temprana |
| pilot | entorno de prueba controlado, no producción |
| paused | desarrollo/colaboración pausada |
| unverified | evidencia insuficiente |
| not-integrated | ruta existente sin integración activa |
| declared | declaración del proyecto |
| historical | válido solo para el corte correspondiente |

## 7.9 Regla final de la enciclopedia

Una afirmación fuerte requiere evidencia fuerte.

Cuando la evidencia no alcanza:

**[NO CONSTA EN FUENTES]**

Cuando hay contradicción:

**[CONFLICTO DOCUMENTAL ABIERTO]**

Cuando un valor procede del proyecto:

**[DECLARADO POR EL PROYECTO]**

Cuando un resultado es histórico:

**[HISTÓRICO — NO PROYECTAR AL HEAD ACTUAL]**


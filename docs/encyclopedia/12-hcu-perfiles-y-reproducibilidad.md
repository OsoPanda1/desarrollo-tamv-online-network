# 17. HCU: perfiles de grafo, modelo sintético federativo y reproducibilidad

**Corte documental:** 2026-12-01  
**Contrato fuente principal:** `docs/architecture/hcu-reconciliation.md`  
**Implementación de perfil federativo:** `data/seed/hcu-federation-model.json`, `lib/hcu/federation-model.ts`  
**API de grafo:** `app/api/v1/hcu/graph/route.ts`  
**API de simulación autenticada:** `app/api/v1/hcu/simulate/route.ts`  
**Motor:** `lib/hcu/model.ts`

## 12.1 Modelo de dos perfiles

HCU mantiene dos perfiles con propósitos y procedencias distintas:

| Perfil | Origen | Uso | Límite |
|---|---|---|---|
| `public-graph-v1` | Grafo público consultado desde el repositorio; la simulación autenticada puede usar el grafo privado del usuario | Explorar el grafo disponible y conservar compatibilidad de API | La composición depende de filas disponibles, usuario y entorno |
| `federations-v1` | Seed versionado incluido en el código | Ejercitar la cobertura de las siete áreas canónicas aunque no exista una semilla relacional aplicada | Los valores son sintéticos y provisionales; no prueba integración productiva |

La interfaz HCU selecciona inicialmente `federations-v1`. Para conservar compatibilidad, las solicitudes API de simulación que omiten `modelProfile` usan por defecto `public-graph-v1`. La ruta de grafo distingue el perfil mediante `?profile=federations-v1` o `?profile=public-graph-v1`.

## 12.2 Modelo histórico preservado

La semilla histórica `data/seed/hcu-graph.json` mantiene seis dominios, 26 átomos y ocho hiperaristas del hub de origen, incluidos sus IDs y límites documentados. El nodo agregado Ω Core no debe confundirse con una fila de dominio o un átomo. Sus valores son hipótesis del prototipo, no mediciones independientes.

La nueva cobertura federativa no reescribe esta semilla ni asigna automáticamente cada dominio histórico a una federación actual.

## 12.3 Esquema de dominios en `federations-v1`

| Orden | ID estable | Nombre canónico |
|---:|---|---|
| 1 | `hcu-fed-identity-trust` | Identidad y confianza |
| 2 | `hcu-fed-knowledge-research` | Conocimiento e investigación |
| 3 | `hcu-fed-governance-accountability` | Gobernanza y responsabilidad |
| 4 | `hcu-fed-artificial-intelligence` | Inteligencia artificial |
| 5 | `hcu-fed-learning-academia` | Aprendizaje y academia |
| 6 | `hcu-fed-economy-participation` | Economía y participación |
| 7 | `hcu-fed-place-community` | Territorio y comunidad |

Cada dominio dispone de tres átomos provisionales. El seed contiene 21 átomos y 21 relaciones: 14 internas (dos por dominio) y siete inter-federación. Las siete conexiones inter-federación alcanzan todos los dominios. Estos recuentos son invariantes protegidas por el módulo de perfil.

## 12.4 F6 — Economía y participación

| ID | Función representada | Límite |
|---|---|---|
| `fed-economy-participation-channels` | Canales de participación económica | No mide transacciones ni conversión reales |
| `fed-economy-value-distribution` | Distribución trazable de valor | No prueba que FairSplit o la distribución de pagos esté activa |
| `fed-economy-contribution-sustainability` | Continuidad sostenible de aportaciones | No es una previsión financiera ni un indicador contable |

F6 es el ámbito funcional que estaba ausente de la simulación anterior. Su presencia elimina el hueco de cobertura **en el perfil sintético**; no valida billing, membresías, Nubiwallet ni TAMV Credits en producción.

## 12.5 Semántica de parámetros

| Parámetro | Semántica documentada | Rango | Naturaleza |
|---|---|---:|---|
| X / `influenceX` | Entrada relativa de influencia | 0–100 | Sintética |
| Y / `riskY` | Entrada relativa de riesgo | 0–100 | Sintética |
| Z / `evidenceZ` | Entrada sintética de evidencia; no es un puntaje de calidad validado | 0–100 | Sintética |
| `weight` | Acoplamiento hipotético de una relación | 0–1 | Sintética |
| `sign` | Dirección algebraica del aporte de la relación | −1 o +1 | Hipótesis del modelo |
| `delayYears` | Rezago de propagación | Entero positivo, acotado por el validador | Hipótesis del modelo |

Los valores X/Y/Z y los pesos no se deben presentar como resultado empírico. P10/mediana/P90 de las corridas reflejan sensibilidad interna al muestreo paramétrico, no intervalos de confianza poblacionales.

## 12.6 Validaciones del seed

El módulo `lib/hcu/federation-model.ts` rechaza datos que incumplen estas invariantes:

- siete dominios exactos, con nombre y orden canónicos;
- 21 átomos exactos, IDs únicos, tres por dominio;
- parámetros X/Y/Z finitos y dentro de 0–100;
- todos los átomos marcados como provisionales;
- 21 relaciones exactas, IDs únicos y extremos que pertenecen al conjunto de átomos;
- peso finito dentro de 0–1, signo −1/+1 y rezago entero positivo;
- relaciones etiquetadas como hipótesis sintéticas;
- exactamente dos relaciones internas por dominio;
- exactamente siete relaciones inter-federación, con participación de las siete áreas.

El hash del grafo incorpora el nombre del perfil y su versión. El hash identifica el contenido serializado; no demuestra validez empírica, autoría, firma, anclaje externo ni integridad del entorno.

## 12.7 Reproducibilidad y límites del motor

El motor actual se identifica como `tamv-hcu-exploratory-v3`. Los escenarios `baseline`, `conservative` y `collaborative` usan factores de ganancia 1,00; 0,75; y 1,10. Se muestrean además decaimiento base, amplificación de riesgo, pesos y rezagos. Estos perfiles no son equivalentes a los escenarios históricos A/B/C del hub.

Para repetir una simulación hay que conservar al menos: perfil y versión del grafo, `sourceGraphHash`, versión del motor, entrada normalizada, semilla, número de corridas Monte Carlo, horizonte, choques, cuarentenas, `inputHash`, `outputHash` y SHA de código. Si falta alguno, se debe declarar qué parte no puede reproducirse con fidelidad.

## 12.8 API y estado del perfil

- `GET /api/v1/hcu/graph?profile=federations-v1`: solicita el grafo federativo sintético.
- `GET /api/v1/hcu/graph?profile=public-graph-v1`: solicita el grafo público disponible.
- `POST /api/v1/hcu/simulate`: simula con perfil explícito; requiere sesión según el contrato actual.
- La UI de `/hcu` muestra los siete dominios y relaciones entre federaciones, con advertencia de parámetros sintéticos.

La estructura del seed se comprobó estáticamente contra el código de la rama. La ejecución integral de la suite, typecheck, build y smoke test real de API deben registrarse por separado; no se infieren de esta inspección.

## 12.9 Estado del trabajo y puertas pendientes

| Puerta | Estado |
|---|---|
| Cubrir los siete dominios en el seed | Implementado en código |
| Validar cardinalidades y referencias | Validador implementado; repetir suite en ejecución verificable |
| Visualizar las siete áreas y sus relaciones | Componente implementado en rama |
| Endpoint JSON por perfil | Implementado en código; prueba HTTP de entorno pendiente |
| Simular con el perfil seleccionado | Ruta y estado de UI conectados; build y prueba E2E pendientes |
| Aplicar perfil a PostgreSQL | No realizado |
| Calibrar X/Y/Z y pesos | Pendiente de método y datos empíricos |
| Correspondencia semántica de los seis dominios históricos con las siete áreas | Pendiente; no se fuerza |
| Despliegue productivo | No verificado |

**Conclusión:** el déficit de cobertura del mapa canónico se resuelve en el perfil de simulación. El modelo histórico y el nuevo perfil conservan su identidad documental y epistemológica.
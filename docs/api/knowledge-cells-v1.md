# API pública de células de conocimiento v1

**Endpoint:** `GET /api/public/knowledge-cells`  
**Estado:** catálogo de contratos; no ejecuta ni certifica los microservicios descritos.  
**Implementación:** `lib/knowledge/cell-registry.ts` y `app/api/public/knowledge-cells/route.ts`.

## Respuesta

El endpoint devuelve JSON con tres campos raíz:

- `cells`: registro indexado por `id`, con tipo, versión, dependencias, formatos, prompt de especialización, endpoint relativo, URL de servicio declarada, casos de prueba, autoría y fechas ISO 8601.
- `relations`: relaciones `requires`, `extends` o `composes` entre IDs existentes.
- `aiExpertiseProfile`: prompt base con límites explícitos de evidencia.

`deploymentStatus` distingue `specification-only` de `deployed-verified`. Las entradas de este catálogo están en `specification-only`: los nombres de host de microservicio no implican que sean resolubles o estén desplegados. `visualizationSample: null` significa que aún no hay demo verificada enlazada.

## Transporte y límites

- Respuesta `200`: catálogo actual.
- Respuesta `304`: `If-None-Match` coincide con el ETag SHA-256 del JSON.
- Respuesta `503`: el registro no pasa las validaciones internas; el mensaje no expone detalles internos.
- Caché: navegador 300 s, CDN 900 s, `stale-while-revalidate` 3600 s.
- CORS: lectura abierta; `OPTIONS` permite `GET` y no se ofrece operación de escritura.
- El registro valida IDs, dependencias, versiones semánticas, rutas, fechas y URLs de muestra. No autentica ni llama a los servicios declarados.

## Ejemplo

```bash
curl -H 'Accept: application/json' https://desarrollo-tamv-online-network.vercel.app/api/public/knowledge-cells
```

La respuesta local puede consultarse en `http://localhost:3000/api/public/knowledge-cells`. Un contrato listado no demuestra capacidad GPU, WebXR, sensores, integración cuántica, telemetría ni rollback; esas propiedades requieren implementación y pruebas independientes.

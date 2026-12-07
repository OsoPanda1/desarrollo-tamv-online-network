# Runbook de firma offline de políticas LATAMV

## Principios

- La política se prepara una vez con una ventana firmada de hasta 24 horas.
- Cada federación firma el mismo archivo preparado desde su propio equipo; las claves privadas no se copian al agregador ni al servidor TAMV.
- El ensamblador exige al menos dos firmas Ed25519 válidas de claves activas pertenecientes a federaciones distintas.
- El runtime renueva una lease de decisión en memoria cada cinco minutos, sin volver a firmar ni hacer I/O en la ruta rápida. La lease nunca excede la caducidad de la política firmada.
- Cambiar reglas, revocar una clave o elevar la revisión mínima requiere una nueva política firmada y actualizar la configuración confiable. La distribución dinámica de revocaciones entre procesos sigue siendo un control pendiente.

## Archivos

- Plantilla: docs/governance/examples/isabella-policy.template.json
- Manifiesto público: archivo de configuración de la organización con claves Ed25519 públicas y campos key_id, algorithm, public_key (PEM), federation y status.
- Preparación y firma: scripts/latamv-policy-sign.mjs

## Flujo de varios equipos

1. Copia la plantilla a un archivo de trabajo y aumenta revision respecto a la política anterior.
2. Prepara la política con una ventana de 12 horas (se puede especificar entre 30 y 86.400 segundos):

   pnpm latamv:policy:tool prepare --policy ./isabella-policy.template.json --out ./isabella-policy.prepared.json --ttl-seconds 43200

3. Distribuye el archivo preparado y el manifiesto público a dos custodios de federaciones distintas por un canal autenticado.
4. Cada custodio comprueba que el key_id le pertenece y firma en su propio equipo. El archivo privado debe tener permisos 0600 en sistemas POSIX:

   pnpm latamv:policy:tool sign --policy ./isabella-policy.prepared.json --manifest ./trusted-keys.json --key-id governance-key-01 --private-key-file ./private-key.pem --out ./signature-governance.json

   El segundo custodio usa su propio key_id, su clave local y otro archivo de salida. No enviar los archivos PEM al agregador.

5. Ensambla el envelope usando únicamente las firmas desprendidas:

   pnpm latamv:policy:tool assemble --policy ./isabella-policy.prepared.json --manifest ./trusted-keys.json --signature ./signature-governance.json --signature ./signature-identity.json --out ./latamv-policy.signed.json

6. Verifica antes de publicar:

   pnpm latamv:policy:tool verify --envelope ./latamv-policy.signed.json --manifest ./trusted-keys.json

7. Publica LATAMV_GOVERNANCE_KEY_MANIFEST_JSON y LATAMV_GOVERNANCE_POLICY_JSON en el gestor de secretos/configuración del entorno servidor. No uses variables NEXT_PUBLIC_* para estas variables.
8. Despliega el entorno, confirma el SHA del despliegue y ejecuta pruebas de autorización allow/deny, política caducada, firma inválida y revocación.

## Controles de liberación

- No publiques la clave privada de TIME UP ni claves de validadores en TAMV.
- La clave TIME UP es distinta de las claves de validadores y debe montarse como secreto de solo lectura.
- No uses una política de ejemplo en producción sin revisión de reglas y aprobación de los custodios.
- El template de ejemplo incluye un allow de chat para cualquier principal autenticado dentro del tenant tamv. Ajusta los selectores si la política de la organización exige una lista cerrada de usuarios.
- La política del ejemplo no habilita despliegue, promoción ni ejecución arbitraria de herramientas.
- El API de LATIDO-G v1.1 no tiene TLS propio; debe permanecer en la red interna y usar un proxy TLS/mTLS cuando se acceda desde fuera del host.

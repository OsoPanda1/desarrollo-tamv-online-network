import { createHash } from "node:crypto"

export const TAMV_CLA_VERSION = "TAMV-CLA-1.0.0"

export const TAMV_CLA_TEXT = `ACUERDO DE COLABORADOR EXTERNO — TAMV ONLINE NETWORK
Versión: ${TAMV_CLA_VERSION}

Al aceptar este acuerdo electrónicamente, confirmo que:
1. Actúo por mi cuenta o con autorización suficiente para ofrecer la contribución indicada.
2. Conservo la autoría y los derechos preexistentes que posea, y concedo a TAMV Online Network una licencia no exclusica, mundial, gratuita y transferible para usar, reproducir, modificar y distribuir mi contribución como parte del proyecto autorizado.
3. El código original que ofrezca para incorporación se ofrece bajo Apache-2.0, salvo que TAMV acuerde por escrito otra licencia compatible antes de aceptarlo.
4. La documentación narrativa original se ofrece bajo CC BY 4.0, salvo acuerdo previo por escrito. Los conjuntos de datos requieren una revisión de licencia específica; no se presupone ODbL.
5. No incluiré secretos, credenciales, datos personales sin base jurídica, código de terceros sin autorización, ni material que vulnere derechos de otras personas.
6. Declararé dependencias, destinos de red, variables de entorno y limitaciones conocidas. Acepto que el escaneo estático es una ayuda de detección y no una certificación de seguridad.
7. La contribución queda sujeta a revisión independiente de seguridad, licencia y estabilidad de interfaz. TAMV puede solicitar cambios, rechazar la integración o retirar una autorización de acceso.
8. Esta aceptación no me concede acceso a repositorios, datos, infraestructura ni despliegues. Cada permiso se otorga por separado, con alcance de proyecto, rutas, acciones y vigencia.
9. Puedo solicitar la revocación de mis permisos. La revocación no elimina automáticamente contribuciones ya incorporadas ni los registros de auditoría necesarios para demostrar su procedencia.
10. TAMV puede conservar mi identificador de cuenta, handle de GitHub, versión y hash del acuerdo, fecha de aceptación y eventos de gobernanza para trazabilidad, seguridad y cumplimiento. No se almacena mi dirección IP en este registro específico.

Este acuerdo no es asesoramiento legal ni una firma electrónica avanzada. Su validez y ejecución deben revisarse según la jurisdicción aplicable antes de un piloto operativo con aportaciones externas.
`

export const TAMV_CLA_SHA512 = createHash("sha512").update(TAMV_CLA_TEXT, "utf8").digest("hex")

export function isCurrentCla(version: string, sha512: string) {
  return version === TAMV_CLA_VERSION && sha512 === TAMV_CLA_SHA512
}

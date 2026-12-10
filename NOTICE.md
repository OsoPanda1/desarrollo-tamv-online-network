# NOTICE — TAMV PAT (Puente de Anclas TAMV)

## 1. Alcance

TAMV PAT es una integración original de TAMV Online Network para conectar representaciones de modalidades no textuales con un espacio textual mediante artefactos de alineación reproducibles, retrieval determinista, gobernanza y evidencia.

El código de TAMV PAT distribuido como software original del repositorio queda sujeto al régimen de licencia indicado por el repositorio (LICENSE / Apache-2.0), salvo avisos más específicos por archivo.

## 2. Atribución metodológica

La arquitectura conceptual que inspira el puente —anclas congeladas, vistas/reescrituras de texto, búsqueda de vistas (PVS), codificador de texto y mapa lineal hacia una representación compartida— fue descrita por Randall Balestriero y Yann LeCun en:

**Balestriero, R.; LeCun, Y. (2026). _Platonic Reasoning: Open-World Multimodal Reasoning Without Training on Paired Data_.**

La reutilización de una idea metodológica, la adaptación de contratos o la adopción de nomenclatura de TAMV no transfiere la autoría de esas ideas. TAMV mantiene esta atribución para evitar confusión de procedencia.

TAMV PAT no declara ser el código oficial del trabajo citado ni declara incorporar código copiado de ese trabajo. Los artefactos de este repositorio se consideran código original de esta integración salvo que un archivo indique lo contrario.

## 3. Terceros

Los codificadores, modelos, datasets, fotografías, audio, vídeo, tipografías, iconos, APIs y otros activos de terceros mantienen sus propias licencias y condiciones. Un weights_sha256, DOI, ORCID o referencia bibliográfica identifica un artefacto; no concede derechos de redistribución.

Antes de publicar artefactos entrenados o pesos derivados deben registrarse: identidad y versión del codificador; hash del artefacto; licencia aplicable; restricciones de uso; procedencia del dataset; base jurídica y consentimiento cuando corresponda; alcance territorial; política de redistribución.

## 4. Licenciamiento híbrido TAMV

La política de licenciamiento del repositorio separa software original Apache-2.0; documentación narrativa original CC BY 4.0; datasets explícitamente aprobados ODbL-1.0 sólo cuando el manifiesto del dataset lo indique; activos privados nombrados mediante instrumento separado; y material de terceros bajo su licencia propia.

## 5. Seguridad y criptografía

Los artefactos sensibles PAT se almacenan mediante AES-256-GCM con clave de servidor de 32 bytes. Las firmas de MSR v2 implementadas por TAMV continúan usando Ed25519; este módulo no declara criptografía poscuántica implementada.

## 6. Estado jurídico

Este NOTICE es una declaración técnica de atribución y alcance de licencia. No constituye dictamen jurídico, opinión fiscal, certificación de privacidad ni garantía de cumplimiento en un país determinado.

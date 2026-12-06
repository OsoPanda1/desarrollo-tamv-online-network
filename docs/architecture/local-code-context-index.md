# Índice local de contexto de código

## Objetivo

Incorporar a TAMV una capacidad inspirada en BrainHUD: descubrir símbolos de código y devolver referencias precisas a archivo y línea para ayudar a desarrolladores y agentes a localizar implementaciones reutilizables. Es una herramienta local de navegación, no un motor de ejecución ni una fuente de autoridad de gobernanza.

## Uso

- `pnpm context:index`: inventario resumido.
- `pnpm context:index -- --query "bookpi hash"`: búsqueda por nombre, ruta o tipo de símbolo.
- `pnpm context:index:json`: salida JSON reproducible para herramientas locales.

La herramienta no requiere nuevas dependencias, no hace llamadas de red, no ejecuta el código indexado y no devuelve cuerpos de código. Calcula SHA-256 por archivo y conserva ruta, nombre de símbolo, tipo y línea de declaración.

## Alcance y límites

- Reconoce declaraciones comunes de TypeScript/JavaScript, Python, Rust, Go y otros lenguajes mediante patrones léxicos.
- No es un parser AST ni reemplaza Tree-sitter; las líneas registradas identifican la declaración, no el rango completo del bloque.
- No indexa archivos de secretos, certificados ni directorios de dependencias/build.
- El índice se calcula al invocar el comando y no se persiste ni se publica automáticamente.
- Las coincidencias son heurísticas. Un resultado no demuestra que el símbolo esté activo, probado o desplegado.
- No sustituye los índices de conocimiento, la memoria de operaciones, el corpus de Isabella ni el ledger BookPI.

## Evolución propuesta

1. Validar la utilidad del índice y sus exclusiones en CI.
2. Añadir navegación por referencias y diagnóstico de enlaces de símbolos solo cuando existan pruebas.
3. Evaluar un parser AST como dependencia explícita únicamente si las limitaciones léxicas generan falsos positivos relevantes.
4. Si se conecta a MCP, mantener la herramienta de solo lectura, con rutas acotadas y sin exponer secretos ni contenido fuente por defecto.

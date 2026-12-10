import test from "node:test"
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"

const readme = readFileSync(resolve(process.cwd(), "README.md"), "utf8")

test("README carries the institutional identity header and references a repository-owned logo", () => {
  assert.match(readme, /TAMV ONLINE NETWORK/)
  assert.match(readme, /Tecnología Avanzada Mexicana Versátil/)
  assert.match(readme, /\.\/public\/tamv-official\.jpg/)
  assert.equal(existsSync(resolve(process.cwd(), "public/tamv-official.jpg")), true)
})

test("README keeps the three-column public identity and repository badge registry", () => {
  assert.match(readme, /Identidad científica y persistencia/)
  assert.match(readme, /Repositorios e indexación abierta/)
  assert.match(readme, /Ecosistema, herramientas y licencias/)
  assert.match(readme, /0009--0008--5050--1539/)
  assert.match(readme, /0000000531699229/)
  assert.match(readme, /10\.5281%2Fzenodo\.19411506/)
  assert.match(readme, /10\.17605%2FOSF\.IO%2FT3WMY/)
  assert.match(readme, /10\.6084\/m9\.figshare\.32098846/)
  assert.match(readme, /ALPHAXIV_MCP_API_KEY|Servidor MCP de investigación alphaXiv/)
})

test("README separates project references from certification, affiliation and production claims", () => {
  assert.match(readme, /no constituyen por sí solos revisión por pares, certificación, acreditación/)
  assert.match(readme, /no se interpreta como certificación de OpenAIRE/)
  assert.match(readme, /no se declara embajada oficial/)
  assert.match(readme, /no demuestra que TAMV tenga un clúster desplegado/)
  assert.match(readme, /La disponibilidad del portal se debe verificar por separado/)
})

test("README licensing badges remain consistent with the asset-level license policy", () => {
  assert.match(readme, /Apache_2\.0_%7C_CC_BY_4\.0_%7C_scoped_data/)
  assert.match(readme, /ODbL-1\.0 solo para datasets identificados/)
  assert.match(readme, /LICENSES\.md/)
  assert.match(readme, /\[Licenciamiento\]\(LICENSES\.md\)/)
})

test("README retains the existing technical and operational documentation after the new introduction", () => {
  assert.match(readme, /## Estado operativo de la comunidad/)
  assert.match(readme, /## 1\. Dónde nace/)
  assert.match(readme, /## 16\. TAMV PAT — Puente de Anclas TAMV/)
  assert.match(readme, /## Servidor MCP de investigación alphaXiv/)
})

#!/usr/bin/env bash
# check-tokens.sh — Espejo local de los validadores de tokens/seguridad del
# orquestador (ARQUITECTURA.md §Reglas de diseño y §Seguridad).
#
# Falla (exit 1) si encuentra: hex en className, valores arbitrarios con unidad,
# estilos inline con literal, font-family fuera de tokens/fonts, secretos con
# prefijo NEXT_PUBLIC_, fetch interno a /api, dangerouslySetInnerHTML sin
# sanitizar, o Google Fonts por CDN.
#
# Exclusiones legítimas:
#   - src/lib/assets/  → los SVG usan hex de DATO en atributos (fill/stroke), no en className.
#   - tokens.css / globals.css → único lugar donde viven los hex y @font-face.
#   - opengraph-image.tsx (paso 018) → next/og (satori) renderiza fuera del DOM
#     del navegador y no resuelve var(--token) de tokens.css; el hex literal en
#     `style={{}}` es obligatorio ahí (mismos valores que [data-theme="dark"]).
set -uo pipefail

cd "$(dirname "$0")/.." || exit 2

SRC="src"
FAIL=0

# Excluye rutas donde el hallazgo es legítimo (assets pictóricos, CSS de tokens,
# generador de OG por next/og).
EXCLUDE='src/lib/assets/|/tokens\.css|/globals\.css|opengraph-image\.tsx'

# report <título> <resultado-grep>
# Si el grep produjo líneas, marca fallo y las imprime.
report() {
  local titulo="$1"
  local hits="$2"
  if [ -n "$hits" ]; then
    echo "✗ $titulo"
    echo "$hits" | sed 's/^/    /'
    FAIL=1
  else
    echo "✓ $titulo"
  fi
}

# 1) Hex en className (colores deben ser variables semánticas)
HITS=$(grep -rEn 'className=.*#[0-9a-fA-F]{3,6}' "$SRC" 2>/dev/null | grep -vE "$EXCLUDE")
report "Sin hex en className" "$HITS"

# 2) Valores arbitrarios con unidad (espaciado/tipografía fuera de la escala 4/8pt)
HITS=$(grep -rEn '(w|h|p|m|gap|text|rounded|top|left|right|bottom)-\[[0-9.]+(px|rem|em|vh|vw)\]' "$SRC" 2>/dev/null | grep -vE "$EXCLUDE")
report "Sin valores arbitrarios con unidad" "$HITS"

# 3) Estilos inline con literal (hex o unidad numérica hardcodeada dentro de style={{ }})
#    Se permite style={{ ... }} con var(--token) o dato dinámico; se prohíbe el literal.
HITS=$(grep -rEn 'style=\{\{[^}]*(#[0-9a-fA-F]{3,6}|[0-9]+(px|rem|em|vh|vw))' "$SRC" 2>/dev/null | grep -vE "$EXCLUDE")
report "Sin estilos inline con literal" "$HITS"

# 4) font-family fuera de tokens/fonts (fuente única self-hosted)
HITS=$(grep -rEn 'font-family' "$SRC" 2>/dev/null | grep -vE "$EXCLUDE|/fonts\.ts")
report "Sin font-family fuera de tokens/fonts" "$HITS"

# 5) Secretos con prefijo NEXT_PUBLIC_ (DATABASE_URI, PAYLOAD_SECRET, ANALYTICS_ID, LEADS_FILE)
HITS=$(grep -rEn 'NEXT_PUBLIC_(DATABASE|PAYLOAD|SECRET|ANALYTICS|LEADS)' "$SRC" 2>/dev/null)
report "Sin secretos con prefijo NEXT_PUBLIC_" "$HITS"

# 6) fetch interno a /api (Server-First: se usa la API local, no HTTP al propio server)
HITS=$(grep -rEn "fetch\(\s*[\"'\`]/api" "$SRC" 2>/dev/null)
report "Sin fetch interno a /api" "$HITS"

# 7) dangerouslySetInnerHTML sin sanitizar (permitido sólo con DOMPurify en el
#    mismo módulo, o el themeScript constante — ARQUITECTURA.md §5 regla 6).
#    JSON-LD (paso 018, home/detalle) también pasa por DOMPurify.sanitize antes
#    del sink, aunque el dato sea propio (content/), no input de usuario.
HITS=$(grep -rEn 'dangerouslySetInnerHTML' "$SRC" 2>/dev/null | grep -vEi 'DOMPurify|themeScript')
report "Sin dangerouslySetInnerHTML sin sanitizar" "$HITS"

# 8) Google Fonts por CDN (la fuente es self-hosted vía next/font/local)
HITS=$(grep -rEn 'fonts\.googleapis' "$SRC" 2>/dev/null)
report "Sin Google Fonts por CDN" "$HITS"

echo
if [ "$FAIL" -ne 0 ]; then
  echo "check:tokens → FALLÓ (ver hallazgos arriba)"
  exit 1
fi
echo "check:tokens → OK"

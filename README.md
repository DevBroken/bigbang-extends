# Catalogo

Repositorio de extensiones distribuidas para [BigBang](https://github.com/DevBroken/BigBang): páginas, mods, plugins y themes instalables desde el panel de administración.

## Plugins/
 - Auditor SEO v1.1.0 (seo-audit.zip)
 - Consentimiento de cookies v1.1.0 (cookie-consent.zip)
 - Security Headers Plus v1.0.0 (security-headers-plus.zip)
 - JSON-LD Schema v1.0.0 (json-ld-schema.zip)

## Themes/
 - BigBang Tube v1.0.0 (youtube.zip)

## Pages/
 - Centro de Privacidad v1.0.0 (privacy-center.zip)

## Mods/
 - Ad Slots v1.0.0 (ad-slots.zip)

`catalog.json` es el índice de extensiones disponibles. La tienda dentro de BigBang está en construcción; por ahora las extensiones también se instalan subiendo el ZIP desde `/admin/plugins`, `/admin/pages` o `/admin/mods`.

## Formato de un paquete

Cada ZIP debe contener **una sola carpeta raíz** con el archivo de manifiesto dentro. Eso es lo que espera `App\Support\PackageExtractor` de BigBang.

Ejemplo, `seo-audit.zip`:

```text
seo-audit/
├── plugin.json
├── Auditor.php
└── SeoAudit.php
```

Manifiestos según el tipo:

| Tipo | Archivo |
|---|---|
| Plugin | `plugin.json` |
| Mod | `mod.json` |
| Página | `page.json` |
| Tema | `.theme.json` (carpeta `themes/`) |

El manifiesto define `name`, `slug`, `description`, `version`, `author`, `type` y los hooks que registra.

## Cómo publicar una extensión

1. Armar la carpeta con su manifiesto y sus archivos.
2. Comprimir **la carpeta**, no su contenido: `zip -r seo-audit.zip seo-audit/`.
3. Probar la instalación en una BigBang local: el paquete pasa por `ExtensionScanner` antes de extraerse.
4. Calcular el hash: `sha256sum seo-audit.zip`.
5. Commitear el ZIP en `plugins/`, `pages/` o `mods/`.
6. Agregar/actualizar la entrada en `catalog.json` con la versión y el hash.
7. Para versiones estables, crear un tag `vX.Y.Z` y apuntar el catálogo a ese tag, nunca a `main`.

## Formato del catálogo

`catalog.json` en la raíz es consumido por BigBang para mostrar las extensiones disponibles y detectar actualizaciones:

```json
{
  "version": 1,
  "updated_at": "2026-11-30T00:00:00Z",
  "extensions": [
    {
      "slug": "seo-audit",
      "name": "Auditor SEO",
      "type": "plugin",
      "version": "1.0.0",
      "summary": "Inspector de meta-tags para todas las plantillas públicas.",
      "requires": { "bigbang": ">=1.0", "php": ">=8.3" },
      "zip": "https://raw.githubusercontent.com/DevBroken/bigbang-extends/main/plugins/seo-audit.zip",
      "sha256": "fbcee16612a2519266c2a231c21a722cb366a85217159636b57e4ce4ef6670c4",
      "size": 4608
    }
  ]
}
```

## Cómo lo consumirá BigBang

- Un setting `market.catalog_url` apuntará a este `catalog.json`, con caché de unas horas en `storage/cache`.
- El panel `/admin/market` listará las extensiones y mostrará un aviso cuando la versión del catálogo sea mayor que la instalada.
- Al instalar, BigBang descargará el ZIP por HTTPS, verificará el `sha256` y reutilizará el mismo flujo de seguridad de la subida manual: escaneo del ZIP, extracción, re-escaneo del directorio y registro de hooks/migraciones.
- Si el hosting no permite descargas, la subida manual de ZIP sigue funcionando como alternativa.

## Seguridad

- El hash garantiza integridad, **no** seguridad: el análisis de BigBang se ejecuta igual.
- Solo se descargan URLs HTTPS de hosts permitidos, con límite de tamaño y timeout.
- El ZIP se guarda fuera del webroot y se borra después de instalar.
- Instalación protegida por CSRF y permiso de superadministrador.

## Enlaces

- BigBang: https://github.com/DevBroken/BigBang
- Wiki: https://github.com/DevBroken/BigBang/wiki
- Demo: https://bigbang.infinityfree.me/

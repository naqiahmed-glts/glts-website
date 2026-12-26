# Adding parts to the catalog

The normal way is the CRM: `/admin/stock` > Add item, with "Show on website" on. It needs no deployment; see the [CRM guide](crm-guide.md).

The file described below is only for listings that are not stock items, or that need extra fields such as specifications or a data sheet. If both have the same `slug`, the stock item is shown.

Parts live in `src/content/data/products.json`. Add a record, run `npm run check:catalog`, then rebuild and deploy. No page templates need to change.

## Example

The values below only show the format.

```json
{
  "id": "glts-0002",
  "slug": "brand-part-number-short-name",
  "name": "Brand PART-NUMBER Short Name",
  "brand": "Brand",
  "partNumber": "PART-NUMBER",
  "category": "temperature-sensors",
  "shortDescription": "One factual sentence.",
  "longDescription": "What the part is and what to check before ordering.",
  "status": "draft",
  "source": "Where the facts were checked, for example the OEM parts manual and page",
  "verifiedOn": null,
  "images": [
    { "src": "/images/products/file.jpg", "alt": "Describe the photo", "width": 1200, "height": 900 }
  ],
  "availability": "enquiry"
}
```

## Publishing

Set `"status": "published"` and `"verifiedOn": "YYYY-MM-DD"` once GLTS confirms that the facts are right and it can handle enquiries for the part. A published record needs at least one image. Put image files in `public/images/products/`.

Drafts have no page, are not in search or the sitemap, and are not sent to the browser. To review them on staging, build with `CATALOG_PREVIEW=true`.

## Rules

- `id` is permanent. Never change it or reuse it, because quote requests refer to it.
- `category` must be a slug from `src/content/categories.ts`.
- `availability` is `enquiry`, or `confirmed` only when GLTS has verified it.
- The same brand and part number cannot appear twice, even if hyphens or spaces differ.

## Optional fields

| Field | Format |
|---|---|
| `aliases` | `["OTHER-NUMBER"]`, also found by search |
| `equipment` | `["YCAL"]`, creates the series filter |
| `specs` | `[{ "label": "Range", "value": "0-100", "unit": "°C" }]` |
| `replacementPart` | Verified replacement number |
| `oemStatus`, `condition`, `compatibilityNote` | Text |
| `datasheet` | Link to a file GLTS may share |
| `related` | List of product `id`s |

Prices are not supported, because the catalog is for quotations.

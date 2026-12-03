
import type { Product } from "@/components/data/products/types";

export function buildCatalogPrompt(products: Product[]) {
  if (products.length === 0) {
    return "NO SE ENCONTRARON PRODUCTOS RELACIONADOS EN EL CATÁLOGO.";
  }

  return products.map((product) => `
================================
PRODUCTO
================================

ID: ${product.id}

Nombre: ${product.name}

Marca: ${product.brand ?? "No especificada"}

Categoría: ${product.category}

Subcategoría: ${product.subcategory ?? "No especificada"}

DESCRIPCIÓN ORIGINAL:
${product.description || "No especificada"}

CARACTERÍSTICAS REGISTRADAS:
${product.features?.join(", ") || "No especificadas"}

PRESENTACIONES REGISTRADAS:
${product.presentations?.join(", ") || "No especificadas"}

APLICACIONES REGISTRADAS:
${product.applications?.join(", ") || "No especificadas"}

INDICACIONES CLÍNICAS REGISTRADAS:
${product.clinicalIndications?.join(", ") || "No especificadas"}

TIPO DE MATERIAL:
${product.materialType ?? "No especificado"}

COMPATIBILIDAD:
${product.compatibility?.join(", ") || "No especificada"}

LIMITACIONES:
${product.limitations?.join(", ") || "No especificadas"}

================================

`).join("\n");
}

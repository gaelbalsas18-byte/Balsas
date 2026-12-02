
import type { Product } from "@/components/data/products/types";

export function buildCatalogPrompt(products: Product[]) {

  if (products.length === 0) {
    return "NO SE ENCONTRARON PRODUCTOS RELACIONADOS EN EL CATÁLOGO.";
  }

  return products.map(product => `

================================
PRODUCTO
================================

ID: ${product.id}

Marca: ${product.brand ?? "No especificada"}

Nombre: ${product.name}

Categoría: ${product.category}

Subcategoría: ${product.subcategory ?? "No especificada"}

Descripción:
${product.description}

Características:
${product.features?.join(", ") || "No especificadas"}

Presentaciones:
${product.presentations?.join(", ") || "No especificadas"}

Aplicaciones:
${product.applications?.join(", ") || "No especificadas"}

Indicaciones clínicas documentadas:
${product.clinicalIndications?.join(", ") || "No especificadas"}

Tipo de material:
${product.materialType ?? "No especificado"}

Compatibilidad:
${product.compatibility?.join(", ") || "No especificada"}

Limitaciones:
${product.limitations?.join(", ") || "No especificadas"}

================================

`).join("\n");
}

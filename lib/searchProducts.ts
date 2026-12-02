
import { allProducts } from "@/components/data/products";
import type { Product } from "@/components/data/products/types";


function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function expandWord(word: string): string[] {
  const result = new Set<string>([word]);

  if (word.endsWith("es") && word.length > 4) {
    result.add(word.slice(0, -2));
  } else if (word.endsWith("s") && word.length > 3) {
    result.add(word.slice(0, -1));
  }

  return [...result];
}

// Sinónimos utilizados únicamente para mejorar la recuperación.
// No representan equivalencias ni indicaciones clínicas.
const synonyms: Record<string, string[]> = {
  resina: ["composite", "compuesta", "restauracion"],
  composite: ["resina", "compuesta"],
  obturacion: ["restauracion", "resina"],
  restauracion: ["obturacion", "composite"],
  adhesivo: ["bond", "adhesion", "sistema adhesivo"],
  bond: ["adhesivo", "adhesion"],
  cemento: ["cementacion", "cemento resinoso"],
  cementacion: ["cemento", "cemento resinoso"],
  corona: ["cementacion", "cemento"],
  carilla: ["cementacion", "estetica"],
  impresion: ["silicona", "material de impresion"],
  silicona: ["impresion", "material de impresion"],
  protesis: ["rebase", "dentadura"],
  dentadura: ["protesis", "rebase"],
  rebase: ["relining", "dentadura"],
  desensibilizacion: ["hipersensibilidad", "desensibilizante"],
  hipersensibilidad: ["desensibilizante", "dentina sensible"],
  estetica: ["pulido", "anterior"],
  anterior: ["estetica", "clase iii", "clase iv"],
  pulido: ["acabado", "estetica"],
};

const stopWords = new Set([
  "que", "cual", "cuales", "como", "para", "por",
  "con", "sin", "una", "uno", "unos", "unas",
  "los", "las", "del", "de", "la", "el",
  "me", "recomiendas", "recomendar", "necesito",
  "quiero", "tengo", "hay", "puedo", "usar",
  "utilizar", "mejor", "mas", "mi", "un",
]);

function getQueryTerms(query: string): string[] {
  const words = normalize(query)
    .split(" ")
    .filter(word => word.length > 1 && !stopWords.has(word));

  const expanded = new Set<string>();

  for (const originalWord of words) {

    const variations = expandWord(originalWord);

    for (const word of variations) {

      expanded.add(word);

      const related = synonyms[word] ?? [];

      for (const synonym of related) {
        expanded.add(normalize(synonym));
      }
    }
  }

  return [...expanded];
}

function scoreField(
  field: string,
  terms: string[],
  weight: number
): number {
  const normalized = normalize(field);

  if (!normalized) return 0;

  let score = 0;

  for (const term of terms) {
    if (normalized.includes(term)) {
      score += weight;
    }
  }

  return score;
}


export function searchProductsByCategory(
  categories: string[]
): Product[] {
  const normalizedCategories = new Set(
    categories.map((category) => normalize(category))
  );

  return allProducts.filter((product) =>
    normalizedCategories.has(normalize(product.category))
  );
}



export function searchProductsByBrand(
  brand: string
): Product[] {

  const normalizedBrand = normalize(brand);

  return allProducts.filter(product =>
    normalize(product.brand ?? "") === normalizedBrand
  );
}


export function searchProducts(
  query: string,
  limit = 20
): Product[] {

  const normalizedQuery = normalize(query);

  if (!normalizedQuery) return [];

  const terms = getQueryTerms(query);

  if (terms.length === 0) return [];

  return allProducts
    .map(product => {

      let score = 0;

      // Coincidencia de frase completa
      const searchableName = normalize(product.name);

      if (
        normalizedQuery.includes(searchableName) &&
        searchableName.length > 2
      ) {
        score += 30;
      }

      // Nombre del producto
      score += scoreField(product.name, terms, 10);

      // Marca
      score += scoreField(product.brand ?? "", terms, 8);

      // Categoría y subcategoría
      score += scoreField(product.category, terms, 7);
      score += scoreField(product.subcategory ?? "", terms, 6);

      // Descripción
      score += scoreField(product.description, terms, 4);

      // Características
      score += scoreField(
        product.features?.join(" ") ?? "",
        terms,
        5
      );

      // Información clínica opcional
      score += scoreField(
        product.applications?.join(" ") ?? "",
        terms,
        8
      );

      score += scoreField(
        product.clinicalIndications?.join(" ") ?? "",
        terms,
        9
      );

      score += scoreField(
        product.materialType ?? "",
        terms,
        5
      );

      score += scoreField(
        product.compatibility?.join(" ") ?? "",
        terms,
        4
      );

      // Presentaciones
      score += scoreField(
        product.presentations?.join(" ") ?? "",
        terms,
        2
      );

      return {
        product,
        score,
      };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(item => item.product);
}

export type Intent =
  | "greeting"
  | "farewell"
  | "thanks"
  | "catalog"
  | "clinical_case"
  | "product"
  | "brand"
  | "comparison"
  | "procedure"
  | "general";

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

const greetings = [
  "hola",
  "buenas",
  "buen dia",
  "buenos dias",
  "buenas tardes",
  "buenas noches",
  "hey",
  "que tal",
  "como estas",
];

const farewells = [
  "adios",
  "hasta luego",
  "nos vemos",
  "bye",
  "hasta pronto",
];

const thanks = [
  "gracias",
  "muchas gracias",
  "te agradezco",
];

const comparisonWords = [
  "vs",
  "versus",
  "comparar",
  "comparacion",
  "comparativa",
  "diferencia",
  "diferencias",
  "mejor",
  "cual conviene",
  "compara",
  "comparalo",
  "compararla",
  "compararlos",
  "compararlas",
  "comparacion",
  "comparar",
  "diferencia",
  "versus",
];

const procedureWords = [
  "protocolo",
  "procedimiento",
  "pasos",
  "como hacer",
  "tecnica",
  "tratamiento",
  "preparacion",
];

const brandWords = [
  "marca",
  "marcas",
  "fabricante",
  "tokuyama",
  "renfert",
  "shining",
  "zhermack",
  "edenta",
  "vericom",
  "redon",
  "audental",
  "dentsply",
  "planmeca",
  "g&h",
  "iq dental",
];

const catalogWords = [
  "catalogo",
  "disponible",
  "disponibles",
  "manejan",
  "tienen",
  "que productos",
  "cuales productos",
  "que resinas",
  "que adhesivos",
  "que cementos",
  "que siliconas",
  "que alginatos",
  "que materiales",
  "inventario",
  "existencias",
];

const productWords = [
  "producto",
  "productos",
  "resina",
  "composite",
  "adhesivo",
  "cemento",
  "cementacion",
  "silicona",
  "impresion",
  "material",
  "materiales",
  "recomiendas",
  "recomendar",
  "alternativa",
  "alternativas",
  "presentacion",
  "presentaciones",
  "precio",
  "comprar",
  "venden",
];

const clinicalWords = [
  "fractura",
  "caries",
  "oclusal",
  "clase",
  "paciente",
  "endodoncia",
  "restauracion",
  "resina",
  "cementacion",
  "corona",
  "incrustacion",
  "operatoria",
  "implante",
  "adhesivo",
  "cemento",
  "protesis",
  "dentadura",
  "dentina",
  "pulpar",
  "gingival",
  "periodontal",
  "ortodoncia",
  "oclusion",
  "estetica dental",
  "hipersensibilidad",
  "carilla",
  "rebase",
];

function includesAny(text: string, words: string[]) {
  return words.some(word => text.includes(word));
}

export function detectIntent(text: string): Intent {
  const q = normalize(text);

  if (!q) return "general";

  if (greetings.includes(q)) return "greeting";
  if (farewells.includes(q)) return "farewell";
  if (thanks.includes(q)) return "thanks";

  if (includesAny(q, comparisonWords)) {
    return "comparison";
  }

  if (includesAny(q, procedureWords)) {
    return "procedure";
  }

  // Las consultas por marca tienen prioridad.
    if (includesAny(q, brandWords)) {
      return "brand";
    }

    // Consultas de inventario.
    if (includesAny(q, catalogWords)) {
      return "catalog";
    }

  if (includesAny(q, clinicalWords)) {
    return "clinical_case";
  }

  if (includesAny(q, productWords)) {
    return "product";
  }

  return "general";
}

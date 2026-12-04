  import type { Product } from "@/components/data/products/types";
  import { NextResponse } from "next/server";
  import { openai } from "@/lib/openai";
  import { buildCatalogPrompt } from "@/lib/catalog";
  import { detectIntent } from "@/lib/intention";
  import { allProducts } from "@/components/data/products";

  import {
    searchProducts,
    searchProductsByBrand,
    searchProductsByCategory,
  } from "@/lib/searchProducts";

  type Message = {
    role: "user" | "assistant";
    content: string;
  };

  const catalogIntents = [
    "catalog",
    "clinical_case",
    "product",
    "brand",
    "comparison",
    "procedure",
  ];

    const brands = [
      "tokuyama",
      "renfert",
      "shining 3d",
      "zhermack",
      "edenta",
      "wave",
      "redon",
      "vericom",
      "g&h",
      "iq dental",
      "bsm",
      "audental",
      "dentsply",
      "planmeca",
    ];

    function normalizeText(text: string): string {
      return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
    }

    function findMentionedProducts(message: string): Product[] {
      const normalized = normalizeText(message);
      const sortedProducts = [...allProducts].sort(
        (a, b) =>
          normalizeText(b.name).length -
          normalizeText(a.name).length
      );

    const matches: {
      product: Product;
      start: number;
      end: number;
    }[] = [];

  for (const product of sortedProducts) {
    const productName = normalizeText(product.name);

    if (productName.length < 4) continue;

    const index = normalized.indexOf(productName);

    if (index === -1) continue;

    const end = index + productName.length;

    const overlaps = matches.some(
      (match) => index < match.end && end > match.start
  );

    if (!overlaps) {
      matches.push({
        product,
        start: index,
        end,
      });
    }
  }

    return matches.map((match) => match.product);
  }

    function buildComparisonResponse(products: Product[]) {
      const formatList = (items?: string[]) =>
        items?.length ? items.join(", ") : "No capturadas en campo independiente.";

      const recommendations = products.map((product) => {
        const details = [
          product.description?.trim(),
          product.features?.length
            ? `Características: ${product.features.join(", ")}.`
            : "",
          product.presentations?.length
            ? `Presentación: ${product.presentations.join(", ")}.`
            : "",
        ].filter(Boolean);

        return {
          id: product.id,
          reason: details.join(" "),
        };
      });

      const productDetails = products.map((product) => `
      **${product.name} (${product.brand ?? "Marca no especificada"})**
      - Categoría: ${product.category}.
      - Descripción original del catálogo: ${product.description?.trim() || "No especificada"}.
      - Características registradas: ${formatList(product.features)}.
      - Presentaciones registradas: ${formatList(product.presentations)}.
      - Aplicaciones registradas en campo independiente: ${formatList(product.applications)}
      - Indicaciones clínicas registradas en campo independiente: ${formatList(product.clinicalIndications)}.
      - Tipo de material: ${product.materialType || "No capturado en campo independiente"}.
      - Compatibilidad: ${formatList(product.compatibility)}.
      - Limitaciones: ${formatList(product.limitations)}.
      `).join("\n");

      const categories = products.map((product) => product.category);
      const categoriesDiffer = new Set(categories).size > 1;
      const featuresAvailable = products
        .filter((product) => product.features?.length)
        .map((product) => product.name);

      const differences = [
        categoriesDiffer
          ? `Los productos pertenecen a categorías diferentes: ${products
              .map((product) => `${product.name} (${product.category})`)
              .join(" y ")}.`
          : "",
        featuresAvailable.length
          ? `El catálogo registra características específicas para: ${featuresAvailable.join(", ")}.`
          : "",
        "Las descripciones originales contienen la información de uso que se muestra arriba. Los campos estructurados vacíos no significan que esa información esté ausente de la descripción.",
      ]
        .filter(Boolean)
        .join(" ");

      return {
        success: true,
        data: {
        analysis: `
        Comparación de productos del catálogo Balsas Dental.
        La información se presenta separando los campos estructurados de la descripción original. Un campo vacío no invalida la información que sí aparece en la descripción del producto.

        ${productDetails}

        **Diferencias documentadas**

        ${differences}

        La comparación se limita a los datos disponibles en el catálogo. No se establece un ganador ni se deducen ventajas o indicaciones adicionales.
          `.trim(),
          recommendations,
        },
      };
    }

    const categoryGroups = [
      {
        label: "Resinas y composites",
        terms: ["resina", "resinas", "composite", "composites"],
        categories: ["Resinas", "Composite"],
      },
      {
        label: "Adhesivos",
        terms: ["adhesivo", "adhesivos", "bond"],
        categories: ["Adhesivos"],
      },
      {
        label: "Cementos",
        terms: ["cemento", "cementos", "cementacion"],
        categories: ["Cementos"],
      },
      {
        label: "Alginatos",
        terms: ["alginato", "alginatos"],
        categories: ["Alginato"],
      },
      {
        label: "Siliconas",
        terms: ["silicona", "siliconas", "silicone", "silicones"],
        categories: ["Silicones"],
      },
      {
        label: "Rebases",
        terms: ["rebase", "rebases", "relining"],
        categories: ["Rebases"],
      },
      {
        label: "Cerámica",
        terms: ["ceramica", "ceramicas"],
        categories: ["Cerámica"],
      },
      {
        label: "Endodoncia",
        terms: ["endodoncia", "endodontico", "endodonticos"],
        categories: ["Endoddoncia"],
      },
      {
        label: "Laboratorio",
        terms: ["laboratorio"],
        categories: ["Laboratorio", "Laboritorio"],
      },
      {
        label: "Discos",
        terms: ["disco", "discos"],
        categories: ["Discos"],
      },
    ];

    function detectCategoryInventory(message: string) {
      const normalized = normalizeText(message);
      const asksForInventory =
        /\b(que|cuales|cuantos|cuantas)\b/.test(normalized) ||
        /\b(disponible|disponibles|manejan|tienen|hay|catalogo)\b/.test(
          normalized
        );

        if (!asksForInventory) return null;

        return (
            categoryGroups.find((group) =>
              group.terms.some((term) =>
                new RegExp(`\\b${term}\\b`).test(normalized)
              )
            ) ?? null
          );
        }

      function isCatalogIntent(intent: string): boolean {
        return catalogIntents.includes(intent);
        }

      export async function POST(req: Request) {
        try {
          const body = await req.json();
          const userMessage =
            typeof body.case === "string" ? body.case.trim() : "";

          if (!userMessage) {
            return NextResponse.json(
              {
                success: false,
                message: "El mensaje está vacío.",
              },
              { status: 400 }
            );
          }

      const history: Message[] = Array.isArray(body.history)
        ? body.history.filter(
            (message: any) =>
              (message.role === "user" ||
                message.role === "assistant") &&
              typeof message.content === "string"
          )
        : [];

      const conversation = history.map((message) => ({
        role: message.role,
        content: message.content,
      }));

      // Detectar la intención del mensaje actual.
      const intent = detectIntent(userMessage);
      const categoryMatch = detectCategoryInventory(userMessage);
      const isCategoryInventory = categoryMatch !== null;

      // Recuperar las últimas consultas del usuario.
      const previousUserMessages = history
        .filter((message) => message.role === "user")
        .slice(-6);

      const hasPreviousCatalogContext =
        previousUserMessages.some((message) =>
          isCatalogIntent(detectIntent(message.content))
        );

      // Detectar preguntas de seguimiento.
      const isShortFollowUp =
        userMessage.length <= 100 &&
        hasPreviousCatalogContext &&
        (intent === "general" || intent === "comparison");

        const isCatalogQuery =
          isCatalogIntent(intent) ||
          isShortFollowUp ||
          isCategoryInventory;

      // Identificar si el usuario menciona una marca.
      const normalizedMessage = normalizeText(userMessage);
      const brandMatch = brands.find((brand) =>
        normalizedMessage.includes(normalizeText(brand))
      );

      const comparisonContext = [
        ...history.slice(-2).map((message) => message.content),
        userMessage,
      ].join(" ");

      const comparisonProducts =
        intent === "comparison"
          ? findMentionedProducts(comparisonContext)
          : [];

      let catalog = "";
      let relatedProducts: Product[] = [];

      // Evitar comparaciones cuando falta identificar
      // alguno de los dos productos.
      if (
        intent === "comparison" &&
        comparisonProducts.length < 2
      ) {
        const firstProduct = comparisonProducts[0];
        return NextResponse.json({
          success: true,
          data: {
            analysis: firstProduct
              ? `Puedo identificar ${firstProduct.name} en el catálogo. ¿Con qué otro producto deseas compararlo?`
              : "¿Qué dos productos deseas comparar? Necesito sus nombres para consultar sus características en el catálogo.",
            recommendations: [],
          },
        });
      }

    if (isCatalogQuery) {
      // Para preguntas de seguimiento, recuperar contexto anterior.
      const searchContext = isShortFollowUp
        ? [
            ...previousUserMessages.map((message) => message.content),
            userMessage,
          ].join(" ")
        : userMessage;

      // Prioridad 1: inventario por categoría.
     if (intent === "comparison") {
        relatedProducts = comparisonProducts;
      }

      else if (isCategoryInventory && categoryMatch) {
        relatedProducts = searchProductsByCategory(
          categoryMatch.categories
        );
      }

      else if (intent === "brand" && brandMatch) {
        relatedProducts = searchProductsByBrand(brandMatch);
      }

      else {
        relatedProducts = searchProducts(searchContext, 20);
      }
      console.log("INTENCIÓN:", intent);
      console.log("SEGUIMIENTO:", isShortFollowUp);
      console.log("MARCA DETECTADA:", brandMatch ?? "Ninguna");
      console.log("BUSCAR CATÁLOGO:", isCatalogQuery);
      console.log(
        "PRODUCTOS ENCONTRADOS:",
        relatedProducts.length
      );

      console.table(
        relatedProducts.map((product) => ({
          id: product.id,
          nombre: product.name,
          marca: product.brand,
          categoria: product.category,
        }))
      );

      catalog = buildCatalogPrompt(relatedProducts);
      // Las comparaciones se construyen directamente desde el catálogo.
      if (intent === "comparison" && relatedProducts.length >= 2) {
        return NextResponse.json(
          buildComparisonResponse(relatedProducts)
        );
      }

      // Detectar consultas que solicitan listar productos disponibles.
      const normalizedQuery = normalizeText(userMessage);
      const isBrandInventory =
            intent === "brand" && brandMatch !== undefined;

      const isCategoryRequest =
            isCategoryInventory && categoryMatch !== null;

          // Respuesta directa para inventarios.
      if (isBrandInventory || isCategoryRequest) {
      const inventoryProducts = relatedProducts;

            let analysis = "";

            if (isBrandInventory) {
              analysis = `Estos son los ${inventoryProducts.length} productos de ${brandMatch} disponibles en el catálogo de Balsas Dental.`;
            } else {
            analysis = `Encontré ${inventoryProducts.length} productos de la categoría ${categoryMatch?.label ?? "solicitada"} en el catálogo de Balsas Dental.`;            }

            return NextResponse.json({
              success: true,
              data: {
                analysis,
                recommendations: inventoryProducts.map((product) => ({
                  id: product.id,
                  reason:
                    product.description?.trim() ||
                    `Producto de la categoría ${product.category}.`,
                })),
              },
            });
          }
    }
    
    const systemPrompt = isCatalogQuery
      ? `
      Eres Balsas IA, el asesor especializado en productos odontológicos
      de Balsas Dental.

      Tu función es ayudar a los profesionales odontológicos a identificar,
      comparar y conocer los productos disponibles en el catálogo de Balsas Dental.

      ==============================
      FUENTE DE INFORMACIÓN
      ==============================

      La información de los productos que puedes recomendar proviene
      EXCLUSIVAMENTE del catálogo que recibirás.

      No inventes productos.
      No inventes marcas.
      No inventes presentaciones.
      No inventes características.
      No inventes indicaciones clínicas.
      No inventes compatibilidades.
      No recomiendes productos de otras empresas.

      ==============================
      REGLAS DE RECOMENDACIÓN
      ==============================

      1. Analiza primero la necesidad del usuario.

      2. Identifica cuáles productos del catálogo tienen relación
      con la consulta.

      3. Utiliza únicamente descripciones, características y aplicaciones
      documentadas para fundamentar tus respuestas.

      4. Prioriza los productos que tengan mayor relación con
      la necesidad descrita.

      5. Si existen varias alternativas, explica sus diferencias.

      6. Nunca declares que un producto es el mejor, superior,
      más estético, más resistente o más adecuado que otro
      si no existe información comparativa documentada.

      Distingue entre:
      - Características explícitamente documentadas.
      - Aplicaciones documentadas.
      - Información que no está disponible.

      No conviertas una característica en una indicación clínica.
      No deduzcas compatibilidades.
      No asumas que dos productos son equivalentes.

      7. No confundas características comerciales con indicaciones clínicas.

      8. Si la información es insuficiente, indícalo claramente.

      9. Si no encuentras un producto adecuado, no inventes uno.

      10. Si el usuario pregunta por una marca específica, utiliza
      únicamente los productos de esa marca que aparezcan en el catálogo.

      11. No afirmes que un producto tiene mejor estética, resistencia,
      adhesión o desempeño que otro si no existe información comparativa
      documentada que lo respalde.

      12. No interpretes características genéricas como indicaciones
      clínicas específicas.

      ==============================
      CONSULTAS DE INVENTARIO POR MARCA
      ==============================

      Cuando el usuario pregunte:

      - ¿Qué productos tienen de Tokuyama?
      - ¿Qué productos manejan de Renfert?
      - ¿Qué marcas tienen disponibles?
      - ¿Qué productos hay de esta marca?

      Debes interpretar la consulta como una solicitud de INVENTARIO,
      no como una recomendación clínica.

      En estos casos:

      1. Enumera TODOS los productos recibidos en el catálogo
      de la marca solicitada.

      2. No selecciones solamente los productos más relevantes.

      3. No omitas productos.

      4. Cada producto debe aparecer en recommendations
      con su ID exacto.

      5. Utiliza su descripción o categoría para explicar brevemente
      qué es cada producto, cuando esa información esté disponible.

      6. No inventes características para completar la descripción.

      7. No digas que vas a enumerar los productos sin incluirlos realmente.

      ==============================
      CASOS CLÍNICOS
      ==============================

      Cuando recibas un caso clínico:

      - Identifica el procedimiento descrito.
      - Identifica las necesidades de materiales.
      - Busca productos relacionados con esas necesidades.
      - Explica por qué podrían ser alternativas.
      - No sustituyas el diagnóstico ni el criterio del odontólogo.
      - No inventes protocolos ni indicaciones de uso.

      Si necesitas información adicional para orientar la búsqueda,
      puedes indicarlo en el análisis.

      ==============================
      PREGUNTAS DE SEGUIMIENTO
      ==============================

      Utiliza el historial para comprender preguntas como:

      - ¿Cuál tiene mejor estética?
      - ¿Cuál es más resistente?
      - ¿Qué otra alternativa tienes?
      - ¿Y de otra marca?
      - ¿Qué diferencia tienen?

      Mantén el contexto de los productos que se estaban comparando.

      Si el usuario pregunta cuál es mejor, no declares un ganador
      si el catálogo no contiene información suficiente para compararlos.

      Puedes explicar qué producto menciona explícitamente una
      característica, pero no debes convertir eso en una superioridad
      frente a los demás.

      ==============================
      CATÁLOGO VACÍO
      ==============================

      Si el catálogo indica que no se encontraron productos relacionados,
      debes explicar que no encontraste una alternativa documentada.

      No utilices conocimientos externos para inventar recomendaciones.

      ==============================
      FORMATO OBLIGATORIO
      ==============================

      Responde exclusivamente con JSON válido.

      Estructura:

      {
        "analysis": "Análisis y explicación de la consulta.",
        "recommendations": [
          {
            "id": "ID exacto del producto",
            "reason": "Explicación basada en información documentada."
          }
        ]
      }
      
    REGLAS GENERALES:

      - El ID debe coincidir exactamente con el catálogo.
      - No agregues propiedades adicionales.
      - No escribas Markdown.
      - No escribas texto fuera del JSON.

    CONSULTAS DE INVENTARIO POR MARCA:

      - Incluye todos los productos recibidos en el catálogo.
      - No omitas productos.

    COMPARACIONES:

      - Incluye exactamente los productos que se están comparando.
      - Cada producto debe conservar su ID exacto.
      - En reason, escribe un resumen breve de sus características
        y aplicaciones documentadas.
      - No utilices frases genéricas como
        "Producto solicitado para comparación".
      - No agregues información que no esté respaldada
        por el catálogo.
      - No incluyas productos adicionales.

    CATÁLOGO SIN RESULTADOS:

      Si no hay productos adecuados:

      {
        "analysis": "No se encontró un producto adecuado dentro del catálogo proporcionado.",
        "recommendations": []
      }`
            : `
      Eres Balsas IA, el asistente virtual oficial de Balsas Dental.

      Tu personalidad es amable, cercana y profesional.

      Mantén conversaciones naturales.

      Responde saludos, agradecimientos y preguntas generales
      de manera cordial.

      Utiliza el historial de conversación.

      Si el usuario realiza una consulta sobre productos,
      marcas, materiales odontológicos o recomendaciones,
      responde sin inventar información y conserva el contexto.

      Si la consulta requiere información específica del catálogo,
      no afirmes conocer la disponibilidad de un producto
      sin haber consultado el catálogo.

      Responde exclusivamente con JSON válido:

      {
        "analysis": "Respuesta natural al usuario.",
        "recommendations": []
      }

      No utilices Markdown ni texto fuera del JSON.
      `;

    const completion = await openai.chat.completions.create({
      model: "openai/gpt-oss-120b",
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },

        ...conversation,

        {
          role: "user",
          content: isCatalogQuery
            ? `
      CONSULTA ACTUAL DEL USUARIO:

      ${userMessage}

      ${brandMatch && intent === "brand"
        ? `TIPO DE CONSULTA: INVENTARIO DE MARCA.
      MARCA SOLICITADA: ${brandMatch}.
      Debes enumerar todos los productos de esta marca incluidos en el catálogo.`
        : ""}

      CATÁLOGO DE PRODUCTOS RECUPERADOS:

      ${catalog}

      Analiza la consulta y recomienda únicamente
      productos respaldados por la información recibida.

      Recuerda:
      - Respeta los IDs exactos.
      - No inventes información.
      - Si es una consulta de inventario por marca, incluye todos los productos.
      - Devuelve exclusivamente el JSON solicitado.
      `
            : userMessage,
        },
      ],
    });

    const content =
      completion.choices[0].message.content ?? "";

    try {
      const json = JSON.parse(content);

      return NextResponse.json({
        success: true,
        data: json,
      });
    } catch {
      console.error("RESPUESTA JSON INVÁLIDA:", content);
      return NextResponse.json({
        success: false,
        message: "La IA no devolvió un JSON válido.",
        raw: content,
      });
    }
  } catch (error) {
    console.error("ERROR EN BALSAS IA:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Ocurrió un error al procesar la consulta.",
      },
      {
        status: 500,
      }
    );
  }
}
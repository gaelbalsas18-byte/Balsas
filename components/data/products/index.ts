
import type { Product } from "./types";

import { tokuyamaProducts } from "./tokuyama";
import { renfertProducts } from "./renfert";
import { shiningProducts } from "./shining";
import { zhermackProducts } from "./zhermack";
import { edentaProducts } from "./edenta";
import { waveProducts } from "./wave";
import { redonProducts } from "./redon";
import { vericomProducts } from "./vericom";
import { ortodonciaProducts } from "./g&h";
import { IqdentalProducts } from "./Iqdental";
import { bsmProducts } from "./bsm";
import { audentalProducts } from "./audental";
import { dentsplyProducts } from "./dentsply";
import { planmecaProducts } from "./planmeca";

export const products = {
  tokuyama: tokuyamaProducts,
  renfert: renfertProducts,
  shining: shiningProducts,
  zhermack: zhermackProducts,
  edenta: edentaProducts,
  wave: waveProducts,
  redon: redonProducts,
  vericom: vericomProducts,
  ortodoncia: ortodonciaProducts,
  Iqdental: IqdentalProducts,
  bsm: bsmProducts,
  audental: audentalProducts,
  dentsply: dentsplyProducts,
  planmeca: planmecaProducts,
};

export const allProducts: Product[] = [
  ...tokuyamaProducts.map(p => ({ ...p, brand: "Tokuyama" })),
  ...renfertProducts.map(p => ({ ...p, brand: "Renfert" })),
  ...shiningProducts.map(p => ({ ...p, brand: "Shining 3D" })),
  ...zhermackProducts.map(p => ({ ...p, brand: "Zhermack" })),
  ...edentaProducts.map(p => ({ ...p, brand: "Edenta" })),
  ...waveProducts.map(p => ({ ...p, brand: "Wave" })),
  ...redonProducts.map(p => ({ ...p, brand: "Redon" })),
  ...vericomProducts.map(p => ({ ...p, brand: "Vericom" })),
  ...ortodonciaProducts.map(p => ({ ...p, brand: "G&H" })),
  ...IqdentalProducts.map(p => ({ ...p, brand: "IQ Dental" })),
  ...bsmProducts.map(p => ({ ...p, brand: "BSM" })),
  ...audentalProducts.map(p => ({ ...p, brand: "Audental" })),
  ...dentsplyProducts.map(p => ({ ...p, brand: "Dentsply" })),
  ...planmecaProducts.map(p => ({ ...p, brand: "Planmeca" })),
];


console.log(
  "CATEGORÍAS DEL CATÁLOGO:",
  [...new Set(allProducts.map((p) => p.category))].sort()
);

console.log(
  "SUBCATEGORÍAS DEL CATÁLOGO:",
  [...new Set(
    allProducts
      .map((p) => p.subcategory)
      .filter(Boolean)
  )].sort()
);

export interface Product {
  id: string;
  name: string;
  brand?: string;
  category: string;
  subcategory?: string;
  description: string;
  images: string[];
  features?: string[];
  presentations?: string[];

  // Información clínica opcional
  applications?: string[];
  clinicalIndications?: string[];
  materialType?: string;
  compatibility?: string[];
  limitations?: string[];
  brochure?: string;
  featured?: boolean;
}

import { useEffect, useState } from "react";
import { getProductFamiliesForCategory, productFamilies, type ProductFamily } from "../data/productCatalog";

type PageCopy = { page: string; heading: string; introduction: string | null };
type CatalogueProduct = {
  productCode: string;
  name: string;
  description: string;
  category: string;
  subcategory: string;
  brand: string | null;
  image: string | null;
  specifications: string[] | null;
  searchTags: string[] | null;
  priceFrom: number | null;
  featured: boolean | null;
  showOnWebsite: boolean | null;
};

type WebsiteContent = { pages: PageCopy[]; products: CatalogueProduct[]; origin: string };
const cmsOrigin = import.meta.env.VITE_DENTAL_CMS_ORIGIN?.trim();
export const dentalCatalogueEnabled = Boolean(cmsOrigin);
let pending: Promise<WebsiteContent> | undefined;
let loaded: WebsiteContent | undefined;

async function loadContent(): Promise<WebsiteContent> {
  const url = new URL("/api/dental-site-content", cmsOrigin);
  const response = await fetch(url, { credentials: "omit", signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`CMS returned ${response.status}`);
  const data: WebsiteContent = await response.json();
  if (!Array.isArray(data.pages) || !Array.isArray(data.products)) {
    throw new Error("CMS returned an invalid content feed");
  }
  return { ...data, origin: url.origin };
}

export function useDentalContent() {
  const [content, setContent] = useState(loaded);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!cmsOrigin) return;
    let active = true;
    pending ??= loadContent().then((data) => {
      loaded = data;
      return data;
    }).catch((error) => {
      pending = undefined;
      throw error;
    });
    pending.then((data) => { if (active) setContent(data); }, () => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);
  return { content, failed };
}

export function productsForCategory(category: string, content?: WebsiteContent): ProductFamily[] {
  const overrides = new Map(content?.products.map((product) => [product.productCode, product]));
  const defaults = getProductFamiliesForCategory(category).filter((product) => !overrides.has(product.id));
  if (!content) return dentalCatalogueEnabled ? [] : defaults;
  const published = content.products
    .filter((product) => product.category === category && product.showOnWebsite !== false)
    .map((product): ProductFamily => {
      const original = productFamilies.find((item) => item.id === product.productCode);
      return {
        id: product.productCode,
        name: product.name,
        categorySlug: product.category,
        subcategory: product.subcategory,
        shortDesc: product.description,
        brand: product.brand ?? undefined,
        keySpecs: product.specifications ?? [],
        tags: product.searchTags ?? [],
        image: product.image ? new URL(product.image, content.origin).href : original?.image,
        ctaType: original?.ctaType ?? "Request quote",
        priceFrom: product.priceFrom ?? undefined,
        featured: Boolean(product.featured),
      };
    });
  return [...defaults, ...published];
}

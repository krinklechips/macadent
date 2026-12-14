export type PublicArticle = {
  id: number;
  slug: string;
  title: string;
  summary: string;
  category: string;
  publishAt: string | null;
  updatedAt: string;
};

export type PublicArticlesResponse = {
  items?: PublicArticle[];
};

export type SiteSectionConfig = {
  enabled: boolean;
  eyebrow: string;
  title: string;
  subtitle: string;
};

export type PublicSiteSectionsResponse = {
  siteSections?: {
    homeInsights?: Partial<SiteSectionConfig>;
  };
};

export type CmsSiteNavLink = {
  id?: string;
  label: string;
  href: string;
  visible?: boolean;
  order?: number;
  description?: string | null;
};

export type CmsSiteNavColumn = {
  id?: string;
  title?: string;
  visible?: boolean;
  order?: number;
  items?: CmsSiteNavLink[];
};

export type CmsSiteNavItem = CmsSiteNavLink & {
  type?: "link" | "mega";
  columns?: CmsSiteNavColumn[];
};

export type CmsSiteNavigation = {
  version?: number;
  primary?: CmsSiteNavItem[];
  cta?: CmsSiteNavLink | null;
};

export type CmsSiteNavigationResponse = {
  siteNavigation?: CmsSiteNavigation;
};

const rawCmsBaseUrl = import.meta.env.VITE_CMS_PLATFORM_BASE_URL?.trim() || "";

export const CMS_PUBLIC_BASE_URL = rawCmsBaseUrl.replace(/\/+$/, "");
export const CMS_TENANT_SLUG = import.meta.env.VITE_CMS_TENANT_SLUG?.trim() || "macadent";
export const NEWSLETTER_POPUP_ENABLED = import.meta.env.VITE_ENABLE_NEWSLETTER_POPUP === "true";

export const DEFAULT_HOME_INSIGHTS_SECTION: SiteSectionConfig = {
  enabled: true,
  eyebrow: "Insights & Updates",
  title: "Practical updates for modern clinics.",
  subtitle: "Planning notes, product updates, and useful reading from the Macadent team."
};

export function buildPublicCmsUrl(path: string, params: Record<string, string | null | undefined> = {}) {
  if (!CMS_PUBLIC_BASE_URL) return null;

  const url = new URL(path, CMS_PUBLIC_BASE_URL);
  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      url.searchParams.set(key, value);
    }
  });

  if (!url.searchParams.has("tenantSlug") && CMS_TENANT_SLUG) {
    url.searchParams.set("tenantSlug", CMS_TENANT_SLUG);
  }

  return url;
}

export function getDisplayArticles(items: PublicArticle[], limit?: number) {
  const preferred = items.filter((item) => String(item.category || "").trim().toLowerCase() === "insights");
  const source = preferred.length ? preferred : items;
  return typeof limit === "number" ? source.slice(0, limit) : source;
}

export function formatArticleCategory(category: string | null | undefined) {
  const normalized = String(category || "").trim();
  if (!normalized) return "UPDATE";
  return normalized.replace(/[-_]+/g, " ").toUpperCase();
}

import { axiosApi } from "@/lib/axios";

export type HomeSectionType =
  | "destinations"
  | "curated"
  | "budget_friendly"
  | "new_on_platform"
  | "top_rated";

export type HomeEntityScope = "hotel" | "tour" | "mixed" | "destination";

export interface HomeDestinationItem {
  _id: string;
  name: string;
  cityQuery: string;
  state: string;
  tagline: string;
  imageUrl: string;
  linkOverride?: string;
  order: number;
  isActive: boolean;
}

export interface PopulatedCuratedItem {
  itemId: string;
  itemType: "hotel" | "tour";
  name: string;
  city: string;
  image: string;
  order: number;
}

export interface HomeSectionItem {
  _id: string;
  key: string;
  title: string;
  subtitle: string;
  sectionType: HomeSectionType;
  entityScope: HomeEntityScope;
  items: Array<{ itemId: string; itemType: "hotel" | "tour"; order: number }>;
  populatedItems?: PopulatedCuratedItem[];
  maxPrice: number | null;
  daysWindow: number | null;
  limit: number;
  bannerAfter: "A" | "B" | "C" | null;
  order: number;
  isActive: boolean;
}

export interface CatalogSearchItem {
  itemId: string;
  itemType: "hotel" | "tour";
  name: string;
  city: string;
  image: string;
  rating: number;
}

export const getHomeDestinations = async (): Promise<HomeDestinationItem[]> => {
  const res = await axiosApi.get("admin/home-discovery/destinations");
  return res.data?.data || [];
};

export const createHomeDestination = async (
  payload: Omit<HomeDestinationItem, "_id" | "order"> & { order?: number }
): Promise<HomeDestinationItem> => {
  const res = await axiosApi.post("admin/home-discovery/destinations", payload);
  return res.data?.data;
};

export const updateHomeDestination = async (
  id: string,
  payload: Partial<HomeDestinationItem>
): Promise<HomeDestinationItem> => {
  const res = await axiosApi.put(`admin/home-discovery/destinations/${id}`, payload);
  return res.data?.data;
};

export const toggleHomeDestinationActive = async (
  id: string
): Promise<HomeDestinationItem> => {
  const res = await axiosApi.patch(
    `admin/home-discovery/destinations/${id}/toggle-active`
  );
  return res.data?.data;
};

export const deleteHomeDestination = async (id: string): Promise<void> => {
  await axiosApi.delete(`admin/home-discovery/destinations/${id}`);
};

export const reorderHomeDestinations = async (
  items: { id: string; order: number }[]
): Promise<void> => {
  await axiosApi.post("admin/home-discovery/destinations/reorder", { items });
};

export const resetHomeDestinations = async (): Promise<HomeDestinationItem[]> => {
  const res = await axiosApi.post("admin/home-discovery/destinations/reset-defaults");
  return res.data?.data || [];
};

export const getHomeSections = async (): Promise<HomeSectionItem[]> => {
  const res = await axiosApi.get("admin/home-discovery/sections");
  return res.data?.data || [];
};

export const createHomeSection = async (
  payload: Partial<HomeSectionItem>
): Promise<HomeSectionItem> => {
  const res = await axiosApi.post("admin/home-discovery/sections", payload);
  return res.data?.data;
};

export const updateHomeSection = async (
  id: string,
  payload: Partial<HomeSectionItem>
): Promise<HomeSectionItem> => {
  const res = await axiosApi.put(`admin/home-discovery/sections/${id}`, payload);
  return res.data?.data;
};

export const toggleHomeSectionActive = async (
  id: string
): Promise<HomeSectionItem> => {
  const res = await axiosApi.patch(`admin/home-discovery/sections/${id}/toggle-active`);
  return res.data?.data;
};

export const deleteHomeSection = async (id: string): Promise<void> => {
  await axiosApi.delete(`admin/home-discovery/sections/${id}`);
};

export const reorderHomeSections = async (
  items: { id: string; order: number }[]
): Promise<void> => {
  await axiosApi.post("admin/home-discovery/sections/reorder", { items });
};

export const resetHomeSections = async (): Promise<HomeSectionItem[]> => {
  const res = await axiosApi.post("admin/home-discovery/sections/reset-defaults");
  return res.data?.data || [];
};

export interface CatalogSearchResponse {
  items: CatalogSearchItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
  nextPage: number | null;
}

export const searchHomeCatalog = async ({
  q = "",
  type = "all",
  page = 1,
  limit = 10,
}: {
  q?: string;
  type?: "all" | "hotel" | "tour";
  page?: number;
  limit?: number;
}): Promise<CatalogSearchResponse> => {
  const res = await axiosApi.get("admin/home-discovery/catalog", {
    params: { q, type, page, limit },
  });
  const body = res.data || {};
  const items: CatalogSearchItem[] = Array.isArray(body.items)
    ? body.items
    : Array.isArray(body.data)
      ? body.data
      : [];
  const total = typeof body.total === "number" ? body.total : items.length;
  const currentPage = typeof body.page === "number" ? body.page : page;
  const currentLimit = typeof body.limit === "number" ? body.limit : limit;
  const totalPages =
    typeof body.totalPages === "number"
      ? body.totalPages
      : Math.max(1, Math.ceil(total / currentLimit));
  const hasMore =
    typeof body.hasMore === "boolean"
      ? body.hasMore
      : currentPage < totalPages;
  return {
    items,
    total,
    page: currentPage,
    limit: currentLimit,
    totalPages,
    hasMore,
    nextPage: hasMore ? currentPage + 1 : null,
  };
};

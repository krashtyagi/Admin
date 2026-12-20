"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  getHomeDestinations,
  createHomeDestination,
  updateHomeDestination,
  toggleHomeDestinationActive,
  deleteHomeDestination,
  reorderHomeDestinations,
  resetHomeDestinations,
  getHomeSections,
  createHomeSection,
  updateHomeSection,
  toggleHomeSectionActive,
  deleteHomeSection,
  reorderHomeSections,
  resetHomeSections,
  searchHomeCatalog,
  HomeDestinationItem,
  HomeSectionItem,
} from "@/services/homeDiscovery.service";

export const useHomeDestinations = () =>
  useQuery<HomeDestinationItem[]>({
    queryKey: ["home_discovery_destinations"],
    queryFn: getHomeDestinations,
    staleTime: 30000,
    refetchOnWindowFocus: false,
  });

export const useCreateHomeDestination = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createHomeDestination,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["home_discovery_destinations"] }),
  });
};

export const useUpdateHomeDestination = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<HomeDestinationItem> }) =>
      updateHomeDestination(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["home_discovery_destinations"] }),
  });
};

export const useToggleHomeDestination = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: toggleHomeDestinationActive,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["home_discovery_destinations"] }),
  });
};

export const useDeleteHomeDestination = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteHomeDestination,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["home_discovery_destinations"] }),
  });
};

export const useReorderHomeDestinations = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: reorderHomeDestinations,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["home_discovery_destinations"] }),
  });
};

export const useResetHomeDestinations = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: resetHomeDestinations,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["home_discovery_destinations"] }),
  });
};

export const useHomeSections = () =>
  useQuery<HomeSectionItem[]>({
    queryKey: ["home_discovery_sections"],
    queryFn: getHomeSections,
    staleTime: 30000,
    refetchOnWindowFocus: false,
  });

export const useCreateHomeSection = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createHomeSection,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["home_discovery_sections"] }),
  });
};

export const useUpdateHomeSection = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<HomeSectionItem> }) =>
      updateHomeSection(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["home_discovery_sections"] }),
  });
};

export const useToggleHomeSection = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: toggleHomeSectionActive,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["home_discovery_sections"] }),
  });
};

export const useDeleteHomeSection = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteHomeSection,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["home_discovery_sections"] }),
  });
};

export const useReorderHomeSections = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: reorderHomeSections,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["home_discovery_sections"] }),
  });
};

export const useResetHomeSections = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: resetHomeSections,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["home_discovery_sections"] }),
  });
};

export const useHomeCatalogSearch = ({
  q,
  type,
  page,
  limit,
  enabled,
}: {
  q: string;
  type: "all" | "hotel" | "tour";
  page: number;
  limit: number;
  enabled: boolean;
}) =>
  useQuery({
    queryKey: ["home_discovery_catalog", q, type, page, limit],
    queryFn: () => searchHomeCatalog({ q, type, page, limit }),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 15000,
  });

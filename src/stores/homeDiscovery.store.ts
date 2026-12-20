import { create } from "zustand";
import type {
  CatalogSearchItem,
  HomeDestinationItem,
  HomeEntityScope,
  HomeSectionItem,
  HomeSectionType,
  PopulatedCuratedItem,
} from "@/services/homeDiscovery.service";

export interface SectionFormState {
  title: string;
  subtitle: string;
  sectionType: HomeSectionType;
  entityScope: HomeEntityScope;
  limit: string;
  maxPrice: string;
  daysWindow: string;
  bannerAfter: "none" | "A" | "B" | "C";
  selectedItems: PopulatedCuratedItem[];
}

export interface DestinationFormState {
  name: string;
  cityQuery: string;
  state: string;
  tagline: string;
  imageUrl: string;
  linkOverride: string;
}

const DEFAULT_SECTION_FORM: SectionFormState = {
  title: "",
  subtitle: "",
  sectionType: "curated",
  entityScope: "mixed",
  limit: "12",
  maxPrice: "",
  daysWindow: "",
  bannerAfter: "none",
  selectedItems: [],
};

const DEFAULT_DESTINATION_FORM: DestinationFormState = {
  name: "",
  cityQuery: "",
  state: "India",
  tagline: "",
  imageUrl: "",
  linkOverride: "",
};

interface HomeDiscoveryStoreState {
  subTab: "sections" | "destinations";
  setSubTab: (tab: "sections" | "destinations") => void;

  // Section modal & form
  sectionModalOpen: boolean;
  sectionModalTab: "details" | "catalog";
  editingSection: HomeSectionItem | null;
  sectionForm: SectionFormState;
  setSectionModalOpen: (open: boolean) => void;
  setSectionModalTab: (tab: "details" | "catalog") => void;
  openCreateSection: () => void;
  openEditSection: (sec: HomeSectionItem) => void;
  updateSectionForm: (patch: Partial<SectionFormState>) => void;
  addPickedItem: (item: CatalogSearchItem) => void;
  removePickedItem: (itemId: string, itemType: "hotel" | "tour") => void;
  movePickedItem: (idx: number, dir: -1 | 1) => void;

  // Catalog picker filter + pagination
  catalogQuery: string;
  catalogType: "all" | "hotel" | "tour";
  catalogPage: number;
  catalogLimit: number;
  setCatalogQuery: (q: string) => void;
  setCatalogType: (type: "all" | "hotel" | "tour") => void;
  setCatalogPage: (page: number) => void;

  // Destination modal & form
  destModalOpen: boolean;
  editingDest: HomeDestinationItem | null;
  destForm: DestinationFormState;
  setDestModalOpen: (open: boolean) => void;
  openCreateDest: () => void;
  openEditDest: (d: HomeDestinationItem) => void;
  updateDestForm: (patch: Partial<DestinationFormState>) => void;
}

export const useHomeDiscoveryStore = create<HomeDiscoveryStoreState>()((set) => ({
  subTab: "sections",
  setSubTab: (subTab) => set({ subTab }),

  sectionModalOpen: false,
  sectionModalTab: "details",
  editingSection: null,
  sectionForm: DEFAULT_SECTION_FORM,
  setSectionModalOpen: (sectionModalOpen) => set({ sectionModalOpen }),
  setSectionModalTab: (sectionModalTab) => set({ sectionModalTab }),
  openCreateSection: () =>
    set({
      editingSection: null,
      sectionModalTab: "details",
      sectionForm: { ...DEFAULT_SECTION_FORM, selectedItems: [] },
      catalogQuery: "",
      catalogType: "all",
      catalogPage: 1,
      sectionModalOpen: true,
    }),
  openEditSection: (sec) =>
    set({
      editingSection: sec,
      sectionModalTab: "details",
      sectionForm: {
        title: sec.title,
        subtitle: sec.subtitle || "",
        sectionType: sec.sectionType,
        entityScope: sec.entityScope,
        limit: String(sec.limit || 12),
        maxPrice: sec.maxPrice ? String(sec.maxPrice) : "",
        daysWindow: sec.daysWindow ? String(sec.daysWindow) : "",
        bannerAfter: sec.bannerAfter || "none",
        selectedItems: sec.populatedItems ? [...sec.populatedItems] : [],
      },
      catalogQuery: "",
      catalogType:
        sec.entityScope === "hotel" || sec.entityScope === "tour"
          ? sec.entityScope
          : "all",
      catalogPage: 1,
      sectionModalOpen: true,
    }),
  updateSectionForm: (patch) =>
    set((state) => ({
      sectionForm: { ...state.sectionForm, ...patch },
    })),
  addPickedItem: (item) =>
    set((state) => {
      const exists = state.sectionForm.selectedItems.some(
        (i) => i.itemId === item.itemId && i.itemType === item.itemType
      );
      if (exists) return state;
      return {
        sectionForm: {
          ...state.sectionForm,
          selectedItems: [
            ...state.sectionForm.selectedItems,
            {
              itemId: item.itemId,
              itemType: item.itemType,
              name: item.name,
              city: item.city,
              image: item.image,
              order: state.sectionForm.selectedItems.length,
            },
          ],
        },
      };
    }),
  removePickedItem: (itemId, itemType) =>
    set((state) => ({
      sectionForm: {
        ...state.sectionForm,
        selectedItems: state.sectionForm.selectedItems
          .filter((i) => !(i.itemId === itemId && i.itemType === itemType))
          .map((i, idx) => ({ ...i, order: idx })),
      },
    })),
  movePickedItem: (idx, dir) =>
    set((state) => {
      const target = idx + dir;
      const list = state.sectionForm.selectedItems;
      if (target < 0 || target >= list.length) return state;
      const next = [...list];
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      return {
        sectionForm: {
          ...state.sectionForm,
          selectedItems: next.map((x, i) => ({ ...x, order: i })),
        },
      };
    }),

  catalogQuery: "",
  catalogType: "all",
  catalogPage: 1,
  catalogLimit: 10,
  setCatalogQuery: (catalogQuery) => set({ catalogQuery, catalogPage: 1 }),
  setCatalogType: (catalogType) => set({ catalogType, catalogPage: 1 }),
  setCatalogPage: (catalogPage) => set({ catalogPage: Math.max(1, catalogPage) }),

  destModalOpen: false,
  editingDest: null,
  destForm: DEFAULT_DESTINATION_FORM,
  setDestModalOpen: (destModalOpen) => set({ destModalOpen }),
  openCreateDest: () =>
    set({
      editingDest: null,
      destForm: { ...DEFAULT_DESTINATION_FORM },
      destModalOpen: true,
    }),
  openEditDest: (d) =>
    set({
      editingDest: d,
      destForm: {
        name: d.name,
        cityQuery: d.cityQuery,
        state: d.state || "India",
        tagline: d.tagline || "",
        imageUrl: d.imageUrl,
        linkOverride: d.linkOverride || "",
      },
      destModalOpen: true,
    }),
  updateDestForm: (patch) =>
    set((state) => ({
      destForm: { ...state.destForm, ...patch },
    })),
}));

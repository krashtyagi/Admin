"use client";

import React, { useMemo } from "react";
import {
  useHomeDestinations,
  useCreateHomeDestination,
  useUpdateHomeDestination,
  useToggleHomeDestination,
  useDeleteHomeDestination,
  useReorderHomeDestinations,
  useResetHomeDestinations,
  useHomeSections,
  useCreateHomeSection,
  useUpdateHomeSection,
  useToggleHomeSection,
  useDeleteHomeSection,
  useReorderHomeSections,
  useResetHomeSections,
  useHomeCatalogSearch,
} from "../_calls/home-discovery.query";
import { useHomeDiscoveryStore } from "@/stores/homeDiscovery.store";
import type {
  HomeEntityScope,
  HomeSectionItem,
  HomeSectionType,
} from "@/services/homeDiscovery.service";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Layers,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";

const SECTION_TYPE_META: Record<
  HomeSectionType,
  { label: string; badgeClass: string; desc: string }
> = {
  destinations: {
    label: "Destinations",
    badgeClass: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
    desc: "Displays cards from the Destination Cards tab",
  },
  curated: {
    label: "Admin Curated",
    badgeClass:
      "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20",
    desc: "Stays blank/hidden on / until you explicitly add items",
  },
  budget_friendly: {
    label: "Budget Auto",
    badgeClass:
      "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    desc: "Sorted automatically by lowest active nightly price",
  },
  new_on_platform: {
    label: "Newest Auto",
    badgeClass:
      "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    desc: "Automatically shows recently joined verified properties",
  },
  top_rated: {
    label: "Top Rated",
    badgeClass:
      "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
    desc: "Highest-rated stays/tours (pinned items appear first)",
  },
};

export default function HomeDiscoverySettings() {
  const subTab = useHomeDiscoveryStore((s) => s.subTab);
  const setSubTab = useHomeDiscoveryStore((s) => s.setSubTab);

  return (
    <div className="space-y-6">
      <Card className="border-border shadow-xs">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Homepage Discovery Manager (/)
              </CardTitle>
              <CardDescription className="mt-1">
                Control the main discovery homepage carousels (Popular Destinations, Best for Trips, Budget Friendly, New on Trivllo, Unique Stays) and city cards.
              </CardDescription>
            </div>
            <div className="inline-flex rounded-xl border border-border bg-muted/40 p-1 shrink-0">
              <button
                type="button"
                onClick={() => setSubTab("sections")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  subTab === "sections"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Home Carousels
              </button>
              <button
                type="button"
                onClick={() => setSubTab("destinations")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  subTab === "destinations"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                Destination Cards
              </button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {subTab === "sections" ? <HomeSectionsPanel /> : <HomeDestinationsPanel />}
    </div>
  );
}

/* ─────────────────────────── HOME SECTIONS PANEL ─────────────────────────── */

function HomeSectionsPanel() {
  const { data: sections = [], isLoading } = useHomeSections();
  const createMut = useCreateHomeSection();
  const updateMut = useUpdateHomeSection();
  const toggleMut = useToggleHomeSection();
  const deleteMut = useDeleteHomeSection();
  const reorderMut = useReorderHomeSections();
  const resetMut = useResetHomeSections();

  const {
    sectionModalOpen,
    sectionModalTab,
    editingSection,
    sectionForm,
    catalogQuery,
    catalogType,
    catalogPage,
    catalogLimit,
    setSectionModalOpen,
    setSectionModalTab,
    openCreateSection,
    openEditSection,
    updateSectionForm,
    addPickedItem,
    removePickedItem,
    movePickedItem,
    setCatalogQuery,
    setCatalogType,
    setCatalogPage,
  } = useHomeDiscoveryStore();

  const {
    title,
    subtitle,
    sectionType,
    entityScope,
    limit,
    maxPrice,
    daysWindow,
    bannerAfter,
    selectedItems,
  } = sectionForm;

  const {
    data: catalogData,
    isFetching: catalogFetching,
    isLoading: catalogInitialLoading,
  } = useHomeCatalogSearch({
    q: catalogQuery,
    type: catalogType,
    page: catalogPage,
    limit: catalogLimit,
    enabled:
      sectionModalOpen &&
      (sectionType === "curated" || sectionType === "top_rated"),
  });

  const catalogResults = catalogData?.items ?? [];
  const catalogTotal = catalogData?.total ?? 0;
  const catalogTotalPages = catalogData?.totalPages ?? 1;
  const catalogStart =
    catalogTotal === 0 ? 0 : (catalogPage - 1) * catalogLimit + 1;
  const catalogEnd = Math.min(catalogPage * catalogLimit, catalogTotal);

  const selectedKeys = useMemo(
    () => new Set(selectedItems.map((i) => `${i.itemType}:${i.itemId}`)),
    [selectedItems]
  );

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error("Section title is required");
      return;
    }
    const payload: Partial<HomeSectionItem> = {
      title: title.trim(),
      subtitle: subtitle.trim(),
      sectionType,
      entityScope: sectionType === "destinations" ? "destination" : entityScope,
      limit: Math.min(30, Math.max(1, Number(limit) || 12)),
      maxPrice:
        sectionType === "budget_friendly" && Number(maxPrice) > 0
          ? Number(maxPrice)
          : null,
      daysWindow:
        sectionType === "new_on_platform" && Number(daysWindow) > 0
          ? Number(daysWindow)
          : null,
      bannerAfter: bannerAfter === "none" ? null : bannerAfter,
      items: selectedItems.map((i, idx) => ({
        itemId: i.itemId,
        itemType: i.itemType,
        order: idx,
      })),
    };

    try {
      if (editingSection) {
        await updateMut.mutateAsync({ id: editingSection._id, payload });
        toast.success("Home section updated");
      } else {
        await createMut.mutateAsync(payload);
        toast.success("Home section created");
      }
      setSectionModalOpen(false);
    } catch {
      toast.error("Failed to save home section");
    }
  };

  const moveSection = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const reordered = [...sections];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(target, 0, moved);
    try {
      await reorderMut.mutateAsync(
        reordered.map((s, order) => ({ id: s._id, order }))
      );
      toast.success("Section order saved");
    } catch {
      toast.error("Failed to reorder sections");
    }
  };

  return (
    <Card className="border-border shadow-xs">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <CardTitle className="text-lg font-bold">
            Homepage Carousels ({sections.length})
          </CardTitle>
          <CardDescription>
            Chunks load progressively as users scroll on `/`. Admin-curated carousels stay blank/hidden until you add items.
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              await resetMut.mutateAsync();
              toast.success("Default home sections restored");
            }}
            disabled={resetMut.isPending}
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
            Reset Defaults
          </Button>
          <Button size="sm" onClick={openCreateSection}>
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Add Section
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {isLoading ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : sections.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-10">
            No home sections configured yet. Click Reset Defaults to seed standard carousels.
          </p>
        ) : (
          sections.map((sec, idx) => {
            const meta = SECTION_TYPE_META[sec.sectionType];
            const pinnedCount = sec.populatedItems?.length || sec.items?.length || 0;
            return (
              <div
                key={sec._id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border border-border p-4 bg-card hover:bg-muted/20 transition-colors"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono text-muted-foreground">
                      #{idx + 1}
                    </span>
                    <h3 className="text-sm font-bold text-foreground">
                      {sec.title}
                    </h3>
                    <Badge variant="outline" className={`text-[10px] ${meta.badgeClass}`}>
                      {meta.label}
                    </Badge>
                    {sec.bannerAfter && (
                      <Badge variant="secondary" className="text-[10px]">
                        Banner {sec.bannerAfter} after
                      </Badge>
                    )}
                    {sec.maxPrice && sec.sectionType === "budget_friendly" && (
                      <Badge variant="secondary" className="text-[10px]">
                        Max ₹{sec.maxPrice.toLocaleString("en-IN")}
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {sec.subtitle || meta.desc}
                  </p>
                  <div className="flex items-center gap-3 text-[11px] text-muted-foreground flex-wrap">
                    <span>Limit: {sec.limit}</span>
                    <span>Scope: {sec.entityScope}</span>
                    {sec.sectionType === "curated" && (
                      <span>
                        Selected: {pinnedCount} items
                        {pinnedCount === 0 && " (blank — hidden on / until filled)"}
                      </span>
                    )}
                    {sec.sectionType === "top_rated" && (
                      <span>
                        Pinned: {pinnedCount} items (auto-filled by top rating)
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Switch
                    checked={sec.isActive}
                    onCheckedChange={async () => {
                      await toggleMut.mutateAsync(sec._id);
                      toast.success("Visibility updated");
                    }}
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    disabled={idx === sections.length - 1}
                    onClick={() => moveSection(idx, 1)}
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8"
                    onClick={() => openEditSection(sec)}
                  >
                    <Pencil className="w-3.5 h-3.5 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={async () => {
                      await deleteMut.mutateAsync(sec._id);
                      toast.success("Section deleted");
                    }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </CardContent>

      {/* Edit / Create Section Modal (wide split workspace on desktop, tabbed on mobile) */}
      <Dialog open={sectionModalOpen} onOpenChange={setSectionModalOpen}>
        {(() => {
          const hasCatalog =
            sectionType === "curated" || sectionType === "top_rated";
          const currentMeta = SECTION_TYPE_META[sectionType];

          return (
            <DialogContent
              className={`w-[calc(100vw-1rem)] sm:w-[95vw] max-h-[92dvh] flex flex-col p-0 gap-0 overflow-hidden rounded-2xl border border-border shadow-2xl ${
                hasCatalog
                  ? "sm:max-w-6xl max-w-6xl"
                  : "sm:max-w-2xl max-w-2xl"
              }`}
            >
              {/* Sticky Header */}
              <DialogHeader className="shrink-0 px-4 sm:px-6 py-4 pr-12 border-b border-border bg-card">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <DialogTitle className="text-base sm:text-lg font-bold tracking-tight text-foreground">
                    {editingSection
                      ? `Edit "${editingSection.title}"`
                      : "Add Homepage Section"}
                  </DialogTitle>
                  <Badge
                    variant="outline"
                    className={`text-[10px] font-semibold ${currentMeta.badgeClass}`}
                  >
                    {currentMeta.label}
                  </Badge>
                </div>
                <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
                  {hasCatalog
                    ? "Configure carousel settings and pick verified hotels or tour companies from the paginated catalog."
                    : "Configure carousel title, ranking rule, item limit, and banner placement."}
                </DialogDescription>

                {/* Mobile segmented tabs (Details vs Catalog) */}
                {hasCatalog && (
                  <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted/60 p-1 mt-2 lg:hidden">
                    <button
                      type="button"
                      onClick={() => setSectionModalTab("details")}
                      className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                        sectionModalTab === "details"
                          ? "bg-background text-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Details</span>
                      {selectedItems.length > 0 && (
                        <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                          {selectedItems.length}
                        </Badge>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSectionModalTab("catalog")}
                      className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                        sectionModalTab === "catalog"
                          ? "bg-background text-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Search className="w-3.5 h-3.5" />
                      <span>Browse Catalog</span>
                      {catalogTotal > 0 && (
                        <Badge variant="outline" className="h-4 px-1.5 text-[10px]">
                          {catalogTotal}
                        </Badge>
                      )}
                    </button>
                  </div>
                )}
              </DialogHeader>

              {/* Scrollable Workspace Body */}
              <div
                className={`flex-1 min-h-0 overflow-y-auto lg:overflow-hidden ${
                  hasCatalog
                    ? "grid grid-cols-1 lg:grid-cols-12"
                    : "p-4 sm:p-6"
                }`}
              >
                {/* Left Column: Settings + Curated Selected Queue */}
                <div
                  className={
                    hasCatalog
                      ? `${
                          sectionModalTab === "details" ? "flex" : "hidden"
                        } lg:flex flex-col lg:col-span-5 lg:border-r border-border lg:overflow-y-auto p-4 sm:p-6 space-y-5 min-h-0`
                      : "space-y-5"
                  }
                >
                  {/* Section Settings Card */}
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold">
                          Section Title
                        </Label>
                        <Input
                          className="h-10"
                          value={title}
                          onChange={(e) =>
                            updateSectionForm({ title: e.target.value })
                          }
                          placeholder="Best for Trips"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold">
                          Section Type
                        </Label>
                        <select
                          value={sectionType}
                          onChange={(e) =>
                            updateSectionForm({
                              sectionType: e.target.value as HomeSectionType,
                            })
                          }
                          className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                        >
                          <option value="destinations">
                            Popular Destinations
                          </option>
                          <option value="curated">
                            Admin Curated (Best for Trips / Unique)
                          </option>
                          <option value="budget_friendly">
                            Budget Friendly (Lowest Price Auto)
                          </option>
                          <option value="new_on_platform">
                            New on Platform (Newest Auto)
                          </option>
                          <option value="top_rated">
                            Top Rated (Auto + Pinned)
                          </option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Subtitle</Label>
                      <Input
                        className="h-10"
                        value={subtitle}
                        onChange={(e) =>
                          updateSectionForm({ subtitle: e.target.value })
                        }
                        placeholder="Handpicked hotels and tours curated by Trivllo"
                      />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold">
                          Card Limit
                        </Label>
                        <Input
                          className="h-10"
                          type="number"
                          min={1}
                          max={30}
                          value={limit}
                          onChange={(e) =>
                            updateSectionForm({ limit: e.target.value })
                          }
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold">Scope</Label>
                        <select
                          value={entityScope}
                          onChange={(e) =>
                            updateSectionForm({
                              entityScope: e.target.value as HomeEntityScope,
                            })
                          }
                          disabled={sectionType === "destinations"}
                          className="w-full h-10 rounded-md border border-input bg-background px-2.5 text-sm"
                        >
                          <option value="mixed">Hotels + Tours</option>
                          <option value="hotel">Hotels Only</option>
                          <option value="tour">Tours Only</option>
                        </select>
                      </div>

                      <div className="space-y-1.5 col-span-2 sm:col-span-1">
                        <Label className="text-xs font-semibold">
                          Banner After
                        </Label>
                        <select
                          value={bannerAfter}
                          onChange={(e) =>
                            updateSectionForm({
                              bannerAfter: e.target.value as
                                | "none"
                                | "A"
                                | "B"
                                | "C",
                            })
                          }
                          className="w-full h-10 rounded-md border border-input bg-background px-2.5 text-sm"
                        >
                          <option value="none">None</option>
                          <option value="A">Rank A (Premium)</option>
                          <option value="B">Rank B (Recommended)</option>
                          <option value="C">Rank C (Featured)</option>
                        </select>
                      </div>

                      {sectionType === "budget_friendly" && (
                        <div className="space-y-1.5 col-span-2 sm:col-span-3">
                          <Label className="text-xs font-semibold">
                            Max Price Cap (₹) — optional
                          </Label>
                          <Input
                            className="h-10"
                            type="number"
                            placeholder="Leave blank for no cap (sorted lowest first)"
                            value={maxPrice}
                            onChange={(e) =>
                              updateSectionForm({ maxPrice: e.target.value })
                            }
                          />
                        </div>
                      )}

                      {sectionType === "new_on_platform" && (
                        <div className="space-y-1.5 col-span-2 sm:col-span-3">
                          <Label className="text-xs font-semibold">
                            Joined Within Last (Days) — optional
                          </Label>
                          <Input
                            className="h-10"
                            type="number"
                            placeholder="Leave blank to show all newest properties"
                            value={daysWindow}
                            onChange={(e) =>
                              updateSectionForm({ daysWindow: e.target.value })
                            }
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Selected / Curated Items Queue */}
                  {hasCatalog && (
                    <div className="space-y-3 pt-4 border-t border-border">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-foreground">
                            Selected Items ({selectedItems.length})
                          </h4>
                          <p className="text-[11px] text-muted-foreground mt-0.5">
                            {sectionType === "curated"
                              ? "Stays hidden on / until at least 1 item is added."
                              : "Shown first; remaining slots auto-fill by top rating."}
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="lg:hidden h-8 text-xs shrink-0"
                          onClick={() => setSectionModalTab("catalog")}
                        >
                          <Plus className="w-3.5 h-3.5 mr-1" />
                          Add
                        </Button>
                      </div>

                      {selectedItems.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-border bg-muted/20 p-5 text-center space-y-1.5">
                          <Sparkles className="w-5 h-5 mx-auto text-muted-foreground/70" />
                          <p className="text-xs font-medium text-foreground">
                            No items selected yet
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            Pick verified hotels or tour companies from the catalog to fill this carousel.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2 max-h-[280px] lg:max-h-[320px] overflow-y-auto pr-1">
                          {selectedItems.map((item, idx) => (
                            <div
                              key={`${item.itemType}:${item.itemId}`}
                              className="flex items-center justify-between gap-2.5 rounded-xl border border-border bg-muted/25 hover:bg-muted/45 p-2.5 transition-colors"
                            >
                              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                <span className="text-[11px] font-mono font-bold text-muted-foreground w-5 text-center shrink-0">
                                  {idx + 1}
                                </span>
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-11 h-11 rounded-lg object-cover shrink-0 border border-border/50"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs sm:text-sm font-semibold truncate text-foreground">
                                    {item.name}
                                  </p>
                                  <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className="text-[11px] text-muted-foreground truncate">
                                      {item.city}
                                    </span>
                                    <span className="text-muted-foreground/40">•</span>
                                    <Badge
                                      variant="outline"
                                      className="text-[9.5px] px-1.5 py-0 h-4 capitalize"
                                    >
                                      {item.itemType}
                                    </Badge>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-0.5 shrink-0">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7"
                                  disabled={idx === 0}
                                  onClick={() => movePickedItem(idx, -1)}
                                  title="Move up"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7"
                                  disabled={idx === selectedItems.length - 1}
                                  onClick={() => movePickedItem(idx, 1)}
                                  title="Move down"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                                  onClick={() =>
                                    removePickedItem(item.itemId, item.itemType)
                                  }
                                  title="Remove"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Right Column: Wide Paginated Verified Catalog Browser */}
                {hasCatalog && (
                  <div
                    className={`${
                      sectionModalTab === "catalog" ? "flex" : "hidden"
                    } lg:flex flex-col lg:col-span-7 min-h-0 bg-muted/10 lg:overflow-hidden`}
                  >
                    {/* Search & Filter Toolbar */}
                    <div className="shrink-0 p-4 sm:px-6 sm:py-4 border-b border-border bg-background/80 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-bold text-foreground">
                          Verified Catalog
                        </h4>
                        <span className="text-[11px] font-medium text-muted-foreground">
                          {catalogTotal} matching listings
                        </span>
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <div className="relative flex-1">
                          <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground pointer-events-none" />
                          <Input
                            className="h-10 pl-9 pr-8 bg-background"
                            placeholder="Search verified hotels or tour companies by name or city..."
                            value={catalogQuery}
                            onChange={(e) => setCatalogQuery(e.target.value)}
                          />
                          {catalogQuery && (
                            <button
                              type="button"
                              onClick={() => setCatalogQuery("")}
                              className="absolute right-2.5 top-2.5 p-0.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                              aria-label="Clear search"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <select
                          value={catalogType}
                          onChange={(e) =>
                            setCatalogType(
                              e.target.value as "all" | "hotel" | "tour"
                            )
                          }
                          className="h-10 sm:w-36 rounded-md border border-input bg-background px-3 text-sm font-medium"
                        >
                          <option value="all">All Types</option>
                          <option value="hotel">Hotels Only</option>
                          <option value="tour">Tours Only</option>
                        </select>
                      </div>
                    </div>

                    {/* Catalog Cards Grid */}
                    <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:px-6 sm:py-4">
                      {catalogInitialLoading ? (
                        <div className="py-16 flex flex-col items-center justify-center gap-2 text-muted-foreground">
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span className="text-xs">Loading verified listings...</span>
                        </div>
                      ) : catalogResults.length === 0 ? (
                        <div className="py-16 text-center space-y-1.5">
                          <Search className="w-6 h-6 mx-auto text-muted-foreground/60" />
                          <p className="text-sm font-medium text-foreground">
                            No matching listings found
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Try a different hotel/tour name, city, or type filter.
                          </p>
                        </div>
                      ) : (
                        <div
                          className={`grid grid-cols-1 sm:grid-cols-2 gap-3 transition-opacity ${
                            catalogFetching ? "opacity-60" : "opacity-100"
                          }`}
                        >
                          {catalogResults.map((item) => {
                            const already = selectedKeys.has(
                              `${item.itemType}:${item.itemId}`
                            );
                            return (
                              <button
                                key={`${item.itemType}:${item.itemId}`}
                                type="button"
                                onClick={() =>
                                  already
                                    ? removePickedItem(
                                        item.itemId,
                                        item.itemType
                                      )
                                    : addPickedItem(item)
                                }
                                className={`group flex items-center gap-3 rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                                  already
                                    ? "border-primary/60 bg-primary/5 hover:bg-primary/10"
                                    : "border-border bg-card hover:border-primary/40 hover:shadow-sm"
                                }`}
                              >
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-14 h-14 rounded-lg object-cover shrink-0 border border-border/40 bg-muted"
                                />
                                <div className="min-w-0 flex-1 space-y-1">
                                  <p className="text-xs sm:text-sm font-semibold text-foreground line-clamp-1">
                                    {item.name}
                                  </p>
                                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                                    <MapPin className="w-3 h-3 shrink-0" />
                                    <span className="truncate">{item.city}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <Badge
                                      variant="outline"
                                      className="text-[9.5px] px-1.5 py-0 h-4 capitalize"
                                    >
                                      {item.itemType}
                                    </Badge>
                                    {item.rating > 0 && (
                                      <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                                        <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                                        {item.rating.toFixed(1)}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <span
                                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shrink-0 transition-colors ${
                                    already
                                      ? "bg-primary text-primary-foreground"
                                      : "bg-muted text-foreground group-hover:bg-primary group-hover:text-primary-foreground"
                                  }`}
                                >
                                  {already ? (
                                    <>
                                      <Check className="w-3 h-3" />
                                      Added
                                    </>
                                  ) : (
                                    <>
                                      <Plus className="w-3 h-3" />
                                      Add
                                    </>
                                  )}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Sticky Catalog Pagination Footer */}
                    <div className="shrink-0 px-4 sm:px-6 py-3 border-t border-border bg-background/90 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5 justify-center sm:justify-start">
                        {catalogFetching && (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                        )}
                        {catalogTotal === 0
                          ? "0 items"
                          : `Showing ${catalogStart}–${catalogEnd} of ${catalogTotal}`}
                      </span>

                      <div className="flex items-center justify-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 px-3 text-xs"
                          disabled={catalogPage <= 1 || catalogFetching}
                          onClick={() => setCatalogPage(catalogPage - 1)}
                        >
                          <ChevronLeft className="w-3.5 h-3.5 mr-1" />
                          Prev
                        </Button>
                        <span className="px-2 font-semibold text-foreground whitespace-nowrap">
                          Page {catalogPage} / {catalogTotalPages}
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 px-3 text-xs"
                          disabled={
                            catalogPage >= catalogTotalPages || catalogFetching
                          }
                          onClick={() => setCatalogPage(catalogPage + 1)}
                        >
                          Next
                          <ChevronRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Sticky Modal Footer */}
              <DialogFooter className="shrink-0 mx-0 mb-0 px-4 sm:px-6 py-3.5 rounded-none border-t border-border bg-muted/40 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
                <span className="hidden sm:inline text-xs text-muted-foreground">
                  {hasCatalog
                    ? `${selectedItems.length} ${
                        selectedItems.length === 1 ? "item" : "items"
                      } selected in this carousel`
                    : "Changes apply immediately to the live homepage feed."}
                </span>
                <div className="flex flex-col-reverse sm:flex-row gap-2 w-full sm:w-auto">
                  <Button
                    variant="outline"
                    className="w-full sm:w-auto"
                    onClick={() => setSectionModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    className="w-full sm:w-auto px-6"
                    onClick={handleSave}
                    disabled={createMut.isPending || updateMut.isPending}
                  >
                    {(createMut.isPending || updateMut.isPending) && (
                      <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                    )}
                    Save Section
                  </Button>
                </div>
              </DialogFooter>
            </DialogContent>
          );
        })()}
      </Dialog>
    </Card>
  );
}

/* ─────────────────────────── DESTINATIONS PANEL ─────────────────────────── */

function HomeDestinationsPanel() {
  const { data: destinations = [], isLoading } = useHomeDestinations();
  const createMut = useCreateHomeDestination();
  const updateMut = useUpdateHomeDestination();
  const toggleMut = useToggleHomeDestination();
  const deleteMut = useDeleteHomeDestination();
  const reorderMut = useReorderHomeDestinations();
  const resetMut = useResetHomeDestinations();

  const {
    destModalOpen,
    editingDest,
    destForm,
    setDestModalOpen,
    openCreateDest,
    openEditDest,
    updateDestForm,
  } = useHomeDiscoveryStore();

  const { name, cityQuery, state, tagline, imageUrl, linkOverride } = destForm;

  const handleSave = async () => {
    if (!name.trim() || !cityQuery.trim() || !imageUrl.trim()) {
      toast.error("Name, city query, and image URL are required");
      return;
    }
    const payload = {
      name: name.trim(),
      cityQuery: cityQuery.trim().toLowerCase(),
      state: state.trim() || "India",
      tagline: tagline.trim(),
      imageUrl: imageUrl.trim(),
      linkOverride: linkOverride.trim(),
      isActive: editingDest ? editingDest.isActive : true,
    };
    try {
      if (editingDest) {
        await updateMut.mutateAsync({ id: editingDest._id, payload });
        toast.success("Destination card updated");
      } else {
        await createMut.mutateAsync(payload);
        toast.success("Destination card created");
      }
      setDestModalOpen(false);
    } catch {
      toast.error("Failed to save destination card");
    }
  };

  const moveDestination = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= destinations.length) return;
    const reordered = [...destinations];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(target, 0, moved);
    try {
      await reorderMut.mutateAsync(
        reordered.map((d, order) => ({ id: d._id, order }))
      );
      toast.success("Destination order saved");
    } catch {
      toast.error("Failed to reorder destination cards");
    }
  };

  return (
    <Card className="border-border shadow-xs">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <Compass className="w-5 h-5 text-primary" />
            Popular Destination Cards ({destinations.length})
          </CardTitle>
          <CardDescription>
            Clicking a card (e.g., Delhi) opens <code>/hotels/find?city=delhi</code> unless a custom link override is set.
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              await resetMut.mutateAsync();
              toast.success("Default destination cards restored");
            }}
            disabled={resetMut.isPending}
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
            Reset Defaults
          </Button>
          <Button size="sm" onClick={openCreateDest}>
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Add Destination
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {destinations.map((d, idx) => (
              <div
                key={d._id}
                className="rounded-2xl border border-border overflow-hidden bg-card flex flex-col"
              >
                <div className="relative aspect-[16/10] bg-muted">
                  <img
                    src={d.imageUrl}
                    alt={d.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 left-3 right-3 text-white">
                    <p className="text-sm font-bold leading-tight">{d.name}</p>
                    <p className="text-[11px] text-white/80">{d.state}</p>
                  </div>
                  <Badge className="absolute top-2.5 left-2.5 text-[10px]">
                    #{idx + 1}
                  </Badge>
                </div>

                <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      {d.tagline || `Explore verified stays in ${d.name}`}
                    </p>
                    <p className="text-[10px] font-mono text-muted-foreground truncate">
                      {d.linkOverride || `/hotels/find?city=${d.cityQuery}`}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-border/60">
                    <Switch
                      checked={d.isActive}
                      onCheckedChange={async () => {
                        await toggleMut.mutateAsync(d._id);
                        toast.success("Visibility updated");
                      }}
                    />
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        disabled={idx === 0}
                        onClick={() => moveDestination(idx, -1)}
                      >
                        <ArrowUp className="w-3 h-3" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        disabled={idx === destinations.length - 1}
                        onClick={() => moveDestination(idx, 1)}
                      >
                        <ArrowDown className="w-3 h-3" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => openEditDest(d)}
                      >
                        <Pencil className="w-3 h-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive"
                        onClick={async () => {
                          await deleteMut.mutateAsync(d._id);
                          toast.success("Destination card deleted");
                        }}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <Dialog open={destModalOpen} onOpenChange={setDestModalOpen}>
        <DialogContent className="w-[calc(100vw-1rem)] sm:w-[95vw] sm:max-w-xl max-w-xl max-h-[92dvh] flex flex-col p-0 gap-0 overflow-hidden rounded-2xl border border-border shadow-2xl">
          <DialogHeader className="shrink-0 px-4 sm:px-6 py-4 pr-12 border-b border-border bg-card">
            <DialogTitle className="text-base sm:text-lg font-bold">
              {editingDest ? `Edit ${editingDest.name}` : "Add Destination Card"}
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              Use any online image URL (Unsplash, Cloudinary, etc.). Preview updates live below.
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-4 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Display Name</Label>
                <Input
                  className="h-10"
                  value={name}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    updateDestForm({
                      name: nextName,
                      ...(!editingDest && !cityQuery
                        ? { cityQuery: nextName.toLowerCase() }
                        : {}),
                    });
                  }}
                  placeholder="Delhi"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">City Query</Label>
                <Input
                  className="h-10"
                  value={cityQuery}
                  onChange={(e) =>
                    updateDestForm({ cityQuery: e.target.value.toLowerCase() })
                  }
                  placeholder="delhi"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">State / Region</Label>
                <Input
                  className="h-10"
                  value={state}
                  onChange={(e) => updateDestForm({ state: e.target.value })}
                  placeholder="Delhi NCR"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Tagline</Label>
                <Input
                  className="h-10"
                  value={tagline}
                  onChange={(e) => updateDestForm({ tagline: e.target.value })}
                  placeholder="Heritage & urban stays"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Image URL</Label>
              <Input
                className="h-10"
                value={imageUrl}
                onChange={(e) => updateDestForm({ imageUrl: e.target.value })}
                placeholder="https://images.unsplash.com/..."
              />
            </div>

            {imageUrl.trim() && (
              <div className="rounded-xl overflow-hidden border border-border aspect-[16/9] bg-muted">
                <img
                  src={imageUrl}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">
                Custom Link Override (optional)
              </Label>
              <Input
                className="h-10"
                value={linkOverride}
                onChange={(e) =>
                  updateDestForm({ linkOverride: e.target.value })
                }
                placeholder={`/hotels/find?city=${cityQuery || "delhi"}`}
              />
            </div>
          </div>

          <DialogFooter className="shrink-0 mx-0 mb-0 px-4 sm:px-6 py-3.5 rounded-none border-t border-border bg-muted/40 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <Button
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => setDestModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              className="w-full sm:w-auto px-6"
              onClick={handleSave}
              disabled={createMut.isPending || updateMut.isPending}
            >
              {(createMut.isPending || updateMut.isPending) && (
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
              )}
              Save Card
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

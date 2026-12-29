"use client";

import React, { useMemo, useState } from "react";
import { ShieldCheck, Loader2, Save, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  useAdminHotelPolicy,
  useUpdateAdminHotelPolicy,
} from "../queryes";
import type { HotelPolicyPayload } from "../dash.service";

const DEFAULT_POLICY: Required<HotelPolicyPayload> = {
  checkInTime: "12:00 PM – 11:00 PM",
  checkInNote:
    "Please notify the property in advance if you expect to arrive after 11:00 PM.",
  checkOutTime: "08:00 AM – 11:00 AM",
  checkOutNote:
    "Late check-out is subject to availability and room turnover.",
  cancellationPolicy:
    "Cancellation and prepayment policies vary by room type and rate plan. Please review specific conditions when selecting your room option.",
  prepaymentRequired: false,
  childrenAllowed: true,
  childrenPolicy: "Children of all ages are welcome.",
  extraBedPolicy:
    "Extra beds and cribs are subject to availability and room capacity.",
  ageRestriction:
    "Primary guest must be at least 18 years of age with a valid government-issued photo ID.",
  quietHours: "22:00 (10:00 PM) – 07:00 (7:00 AM)",
  smokingAllowed: false,
  smokingPolicy:
    "Smoking is strictly prohibited indoors. Designated outdoor smoking areas are available.",
  petsAllowed: false,
  petPolicy: "Pets are not allowed on the property.",
};

export function HotelPoliciesEditor({ hotelId }: { hotelId: string }) {
  const { data, isLoading } = useAdminHotelPolicy(hotelId);
  const saveMutation = useUpdateAdminHotelPolicy();
  const [draft, setDraft] = useState<Required<HotelPolicyPayload> | null>(null);

  const serverForm = useMemo<Required<HotelPolicyPayload>>(() => {
    const p = data?.data;
    if (!p) return DEFAULT_POLICY;
    return {
      checkInTime: p.checkInTime || DEFAULT_POLICY.checkInTime,
      checkInNote: p.checkInNote || DEFAULT_POLICY.checkInNote,
      checkOutTime: p.checkOutTime || DEFAULT_POLICY.checkOutTime,
      checkOutNote: p.checkOutNote || DEFAULT_POLICY.checkOutNote,
      cancellationPolicy:
        p.cancellationPolicy || DEFAULT_POLICY.cancellationPolicy,
      prepaymentRequired:
        typeof p.prepaymentRequired === "boolean"
          ? p.prepaymentRequired
          : DEFAULT_POLICY.prepaymentRequired,
      childrenAllowed:
        typeof p.childrenAllowed === "boolean"
          ? p.childrenAllowed
          : DEFAULT_POLICY.childrenAllowed,
      childrenPolicy: p.childrenPolicy || DEFAULT_POLICY.childrenPolicy,
      extraBedPolicy: p.extraBedPolicy || DEFAULT_POLICY.extraBedPolicy,
      ageRestriction: p.ageRestriction || DEFAULT_POLICY.ageRestriction,
      quietHours: p.quietHours || DEFAULT_POLICY.quietHours,
      smokingAllowed:
        typeof p.smokingAllowed === "boolean"
          ? p.smokingAllowed
          : DEFAULT_POLICY.smokingAllowed,
      smokingPolicy: p.smokingPolicy || DEFAULT_POLICY.smokingPolicy,
      petsAllowed:
        typeof p.petsAllowed === "boolean"
          ? p.petsAllowed
          : DEFAULT_POLICY.petsAllowed,
      petPolicy: p.petPolicy || DEFAULT_POLICY.petPolicy,
    };
  }, [data]);

  const form = draft ?? serverForm;

  const setForm = (
    updater:
      | Required<HotelPolicyPayload>
      | ((prev: Required<HotelPolicyPayload>) => Required<HotelPolicyPayload>),
  ) => {
    setDraft((prev) => {
      const current = prev ?? serverForm;
      return typeof updater === "function" ? updater(current) : updater;
    });
  };

  const handleSave = async () => {
    try {
      await saveMutation.mutateAsync({ hotelId, data: form });
      setDraft(null);
      toast.success("Hotel policies & house rules saved!");
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(msg || "Failed to save hotel policies");
    }
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border/60">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
          <div>
            <h2 className="text-sm font-bold text-foreground">
              Hotel Policies &amp; House Rules
            </h2>
            <p className="text-[11px] text-muted-foreground">
              Edit guest rules shown publicly on the hotel details page.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setForm(DEFAULT_POLICY)}
            className="h-8 text-xs gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Defaults
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={saveMutation.isPending || isLoading}
            className="h-8 text-xs gap-1.5"
          >
            {saveMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            Save Policies
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="py-6 flex items-center justify-center text-xs text-muted-foreground gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading policies...
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Check-in Time
              </label>
              <Input
                value={form.checkInTime}
                onChange={(e) =>
                  setForm((f) => ({ ...f, checkInTime: e.target.value }))
                }
                placeholder="12:00 PM – 11:00 PM"
              />
              <Input
                value={form.checkInNote}
                onChange={(e) =>
                  setForm((f) => ({ ...f, checkInNote: e.target.value }))
                }
                placeholder="Check-in note"
                className="text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Check-out Time
              </label>
              <Input
                value={form.checkOutTime}
                onChange={(e) =>
                  setForm((f) => ({ ...f, checkOutTime: e.target.value }))
                }
                placeholder="08:00 AM – 11:00 AM"
              />
              <Input
                value={form.checkOutNote}
                onChange={(e) =>
                  setForm((f) => ({ ...f, checkOutNote: e.target.value }))
                }
                placeholder="Check-out note"
                className="text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Cancellation &amp; Prepayment
              </label>
              <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                <span>Prepayment required</span>
                <Switch
                  checked={form.prepaymentRequired}
                  onCheckedChange={(checked) =>
                    setForm((f) => ({ ...f, prepaymentRequired: checked }))
                  }
                />
              </label>
            </div>
            <Textarea
              rows={2}
              value={form.cancellationPolicy}
              onChange={(e) =>
                setForm((f) => ({ ...f, cancellationPolicy: e.target.value }))
              }
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Children &amp; Extra Beds
                </label>
                <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                  <span>Children allowed</span>
                  <Switch
                    checked={form.childrenAllowed}
                    onCheckedChange={(checked) =>
                      setForm((f) => ({ ...f, childrenAllowed: checked }))
                    }
                  />
                </label>
              </div>
              <Input
                value={form.childrenPolicy}
                onChange={(e) =>
                  setForm((f) => ({ ...f, childrenPolicy: e.target.value }))
                }
                placeholder="Children policy"
              />
              <Input
                value={form.extraBedPolicy}
                onChange={(e) =>
                  setForm((f) => ({ ...f, extraBedPolicy: e.target.value }))
                }
                placeholder="Extra bed policy"
                className="text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Age &amp; ID Requirement
              </label>
              <Textarea
                rows={2}
                value={form.ageRestriction}
                onChange={(e) =>
                  setForm((f) => ({ ...f, ageRestriction: e.target.value }))
                }
              />
              <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground block pt-1">
                Quiet Hours
              </label>
              <Input
                value={form.quietHours}
                onChange={(e) =>
                  setForm((f) => ({ ...f, quietHours: e.target.value }))
                }
                placeholder="22:00 (10:00 PM) – 07:00 (7:00 AM)"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Smoking Policy
                </label>
                <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                  <span>Allowed</span>
                  <Switch
                    checked={form.smokingAllowed}
                    onCheckedChange={(checked) =>
                      setForm((f) => ({ ...f, smokingAllowed: checked }))
                    }
                  />
                </label>
              </div>
              <Textarea
                rows={2}
                value={form.smokingPolicy}
                onChange={(e) =>
                  setForm((f) => ({ ...f, smokingPolicy: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Pet Policy
                </label>
                <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                  <span>Allowed</span>
                  <Switch
                    checked={form.petsAllowed}
                    onCheckedChange={(checked) =>
                      setForm((f) => ({ ...f, petsAllowed: checked }))
                    }
                  />
                </label>
              </div>
              <Textarea
                rows={2}
                value={form.petPolicy}
                onChange={(e) =>
                  setForm((f) => ({ ...f, petPolicy: e.target.value }))
                }
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

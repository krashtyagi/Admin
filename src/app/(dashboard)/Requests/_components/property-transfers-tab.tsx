"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosApi } from "@/lib/axios";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import {
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRightLeft,
  Building2,
  Calendar,
  RefreshCw,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";

export function PropertyTransfersTab() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [approveId, setApproveId] = useState<string | null>(null);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [adminRemark, setAdminRemark] = useState("");

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [search]);

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["admin-property-transfers", debouncedSearch, statusFilter, page, limit],
    queryFn: async () => {
      const res = await axiosApi.get("/admin/vendor-properties/transfers", {
        params: {
          search: debouncedSearch || undefined,
          status: statusFilter === "all" ? undefined : statusFilter,
          page,
          limit,
        },
      });
      return res.data;
    },
    staleTime: 1000 * 60 * 2,
  });

  const approveMutation = useMutation({
    mutationFn: async ({ id, remark }: { id: string; remark: string }) => {
      const res = await axiosApi.patch(
        `/admin/vendor-properties/transfers/${id}/approve`,
        { remark }
      );
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(data?.message || "Property transfer approved successfully!");
      setApproveId(null);
      setAdminRemark("");
      queryClient.invalidateQueries({ queryKey: ["admin-property-transfers"] });
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || err?.message || "Failed to approve transfer"
      );
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ id, remark }: { id: string; remark: string }) => {
      const res = await axiosApi.patch(
        `/admin/vendor-properties/transfers/${id}/reject`,
        { remark }
      );
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(data?.message || "Property transfer request rejected.");
      setRejectId(null);
      setAdminRemark("");
      queryClient.invalidateQueries({ queryKey: ["admin-property-transfers"] });
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || err?.message || "Failed to reject transfer"
      );
    },
  });

  const requests = data?.data?.requests || [];
  const pagination = data?.data?.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 };

  const pendingCount = requests.filter((r: any) => r.status === "pending").length;
  const approvedCount = requests.filter((r: any) => r.status === "approved").length;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return (
          <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-[10px] py-0.5 px-2">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Approved
          </Badge>
        );
      case "rejected":
        return (
          <Badge className="bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30 text-[10px] py-0.5 px-2">
            <XCircle className="w-3 h-3 mr-1" />
            Rejected
          </Badge>
        );
      case "cancelled":
        return (
          <Badge variant="outline" className="text-zinc-500 text-[10px] py-0.5 px-2">
            Cancelled
          </Badge>
        );
      default:
        return (
          <Badge className="bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30 text-[10px] py-0.5 px-2">
            <Clock className="w-3 h-3 mr-1" />
            Pending Verification
          </Badge>
        );
    }
  };

  const selectedApproveReq = requests.find((r: any) => r._id === approveId);
  const selectedRejectReq = requests.find((r: any) => r._id === rejectId);

  return (
    <div className="space-y-6">
      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-card border border-border/60 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Total Requests</p>
            <p className="text-2xl font-bold text-foreground">{pagination.total}</p>
          </div>
          <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
            <ArrowRightLeft className="h-5 w-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border/60 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Pending Review</p>
            <p className="text-2xl font-bold text-amber-500">{pendingCount}</p>
          </div>
          <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
            <Clock className="h-5 w-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border/60 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Completed Transfers</p>
            <p className="text-2xl font-bold text-emerald-500">{approvedCount}</p>
          </div>
          <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* ── Filter Bar ── */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-card p-3 rounded-2xl border border-border/60">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search property or receiver email..."
            className="pl-9 h-9 text-xs rounded-xl"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select value={statusFilter} onValueChange={(val) => { setStatusFilter(val); setPage(1); }}>
            <SelectTrigger className="h-9 text-xs rounded-xl w-36">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">All Statuses</SelectItem>
              <SelectItem value="pending" className="text-xs">Pending</SelectItem>
              <SelectItem value="approved" className="text-xs">Approved</SelectItem>
              <SelectItem value="rejected" className="text-xs">Rejected</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="icon"
            onClick={() => refetch()}
            disabled={isRefetching}
            className="h-9 w-9 rounded-xl shrink-0"
          >
            <RefreshCw className={`h-4 w-4 ${isRefetching ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {/* ── Requests Table ── */}
      <div className="rounded-2xl border border-border/60 overflow-hidden bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30">
              <TableHead className="text-xs font-semibold">Property</TableHead>
              <TableHead className="text-xs font-semibold">Sender (Owner)</TableHead>
              <TableHead className="text-xs font-semibold">Receiver Account</TableHead>
              <TableHead className="text-xs font-semibold">Reason</TableHead>
              <TableHead className="text-xs font-semibold">Status</TableHead>
              <TableHead className="text-xs font-semibold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10 text-xs text-muted-foreground">
                  <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-primary" />
                  Loading transfer requests...
                </TableCell>
              </TableRow>
            ) : requests.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10 text-xs text-muted-foreground">
                  No property transfer requests found.
                </TableCell>
              </TableRow>
            ) : (
              requests.map((req: any) => (
                <TableRow key={req._id} className="hover:bg-muted/20">
                  <TableCell className="py-3.5">
                    <div className="space-y-0.5">
                      <p className="font-semibold text-xs text-foreground flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-primary shrink-0" />
                        {req.propertyName}
                      </p>
                      <Badge variant="outline" className="text-[10px] capitalize px-1.5 py-0 text-muted-foreground">
                        {req.serviceType}
                      </Badge>
                    </div>
                  </TableCell>

                  <TableCell className="py-3.5">
                    <div className="space-y-0.5 text-xs">
                      <p className="font-medium text-foreground">
                        {req.senderUserId?.firstName} {req.senderUserId?.lastName}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {req.senderUserId?.email}
                      </p>
                    </div>
                  </TableCell>

                  <TableCell className="py-3.5">
                    <div className="space-y-0.5 text-xs">
                      <p className="font-medium text-foreground">
                        {req.receiverUserId
                          ? `${req.receiverUserId?.firstName || ""} ${req.receiverUserId?.lastName || ""}`.trim()
                          : "Registered Vendor"}
                      </p>
                      <p className="text-[11px] text-muted-foreground">{req.receiverEmail}</p>
                    </div>
                  </TableCell>

                  <TableCell className="py-3.5 max-w-[200px]">
                    <p className="text-xs text-zinc-600 dark:text-zinc-300 truncate" title={req.reason}>
                      {req.reason || "No reason specified"}
                    </p>
                    {req.adminRemark && (
                      <p className="text-[10px] text-zinc-400 italic mt-0.5 truncate" title={req.adminRemark}>
                        Admin Note: {req.adminRemark}
                      </p>
                    )}
                  </TableCell>

                  <TableCell className="py-3.5">
                    {getStatusBadge(req.status)}
                  </TableCell>

                  <TableCell className="py-3.5 text-right">
                    {req.status === "pending" ? (
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          size="sm"
                          onClick={() => {
                            setApproveId(req._id);
                            setAdminRemark("");
                          }}
                          className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-2.5"
                        >
                          Verify & Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setRejectId(req._id);
                            setAdminRemark("");
                          }}
                          className="h-7 text-xs border-rose-500/30 text-rose-500 hover:bg-rose-500/10 rounded-lg px-2.5"
                        >
                          Reject
                        </Button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-muted-foreground capitalize">
                        {req.status}
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* ── Pagination ── */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between p-3 border-t border-border/40 text-xs text-muted-foreground">
            <span>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
            </span>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-7 w-7 p-0 rounded-lg"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="h-7 w-7 p-0 rounded-lg"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* ── Approve Confirmation Dialog ── */}
      <AlertDialog open={!!approveId} onOpenChange={(open) => !open && setApproveId(null)}>
        <AlertDialogContent className="max-w-md rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-base font-bold">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              <span>Approve Property Ownership Transfer</span>
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-muted-foreground pt-1">
              Are you sure you want to transfer property <strong>{selectedApproveReq?.propertyName}</strong> from vendor <strong>{selectedApproveReq?.senderUserId?.email}</strong> to <strong>{selectedApproveReq?.receiverEmail}</strong>?
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="rounded-xl border border-border/60 bg-muted/40 p-2.5 text-[11px] text-muted-foreground">
            Once approved, the property ownership and reviews will be permanently reassigned to the receiver account.
          </div>

          <div className="space-y-1.5 py-2">
            <label className="text-xs font-medium text-foreground">Admin Approval Remark (Optional)</label>
            <Input
              value={adminRemark}
              onChange={(e) => setAdminRemark(e.target.value)}
              placeholder="e.g. Verified business documentation and receiver consent"
              className="text-xs h-9 rounded-xl"
            />
          </div>

          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="text-xs rounded-xl h-9">Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={approveMutation.isPending}
              onClick={() => {
                if (approveId) {
                  approveMutation.mutate({ id: approveId, remark: adminRemark });
                }
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded-xl h-9"
            >
              {approveMutation.isPending ? "Approving..." : "Confirm & Transfer Property"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ── Reject Confirmation Dialog ── */}
      <AlertDialog open={!!rejectId} onOpenChange={(open) => !open && setRejectId(null)}>
        <AlertDialogContent className="max-w-md rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-base font-bold text-rose-500">
              <XCircle className="w-5 h-5" />
              <span>Reject Transfer Request</span>
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-muted-foreground pt-1">
              Provide a reason for rejecting the property transfer request for <strong>{selectedRejectReq?.propertyName}</strong>.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-1.5 py-2">
            <label className="text-xs font-medium text-foreground">Rejection Reason *</label>
            <Input
              value={adminRemark}
              onChange={(e) => setAdminRemark(e.target.value)}
              placeholder="e.g. Receiver account unverified or request unauthorized"
              className="text-xs h-9 rounded-xl"
            />
          </div>

          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="text-xs rounded-xl h-9">Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={rejectMutation.isPending || !adminRemark.trim()}
              onClick={() => {
                if (rejectId) {
                  rejectMutation.mutate({ id: rejectId, remark: adminRemark });
                }
              }}
              className="bg-rose-600 hover:bg-rose-700 text-white text-xs rounded-xl h-9"
            >
              {rejectMutation.isPending ? "Rejecting..." : "Reject Request"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default PropertyTransfersTab;

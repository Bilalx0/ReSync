"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Zap } from "lucide-react";

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  totalRows: number;
  limit: number;
}

export function UpgradeModal({ open, onOpenChange, totalRows, limit }: UpgradeModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <Zap className="h-5 w-5 text-yellow-500" />
            <DialogTitle>Upgrade to ReconcileFast Pro</DialogTitle>
          </div>
          <DialogDescription>
            You're trying to reconcile <strong>{totalRows.toLocaleString()} rows</strong>, but the Free tier is limited to {limit} rows per check.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Your files</span>
              <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                {totalRows.toLocaleString()} rows
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Free tier limit</span>
              <Badge variant="outline">{limit} rows</Badge>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-semibold">What you get with Pro:</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-600" />
                Unlimited rows per reconciliation
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-600" />
                Full reconciliation history
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-600" />
                Priority email support
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-600" />
                Advanced fuzzy matching
              </li>
            </ul>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
            Maybe later
          </Button>
          <Button className="w-full sm:w-auto gap-2">
            <Zap className="h-4 w-4" />
            Upgrade to Pro
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
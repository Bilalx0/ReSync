"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowRight, FileText } from "lucide-react";

interface ColumnMapperProps {
  headersA: string[];
  headersB: string[];
  onBack: () => void;
  onStartReconciliation: (mapping: {
    idKeyA: string;
    amountKeyA: string;
    idKeyB: string;
    amountKeyB: string;
  }) => void;
}

export function ColumnMapper({ headersA, headersB, onBack, onStartReconciliation }: ColumnMapperProps) {
  const [idKeyA, setIdKeyA] = useState("");
  const [amountKeyA, setAmountKeyA] = useState("");
  const [idKeyB, setIdKeyB] = useState("");
  const [amountKeyB, setAmountKeyB] = useState("");

  const isFormValid = idKeyA && amountKeyA && idKeyB && amountKeyB;

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Map Your Columns
        </CardTitle>
        <CardDescription>
          Tell us which columns represent the Unique ID and the Amount in each file.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* File A Mapping */}
        <div className="space-y-4 p-4 bg-blue-50/50 rounded-lg border border-blue-100">
          <h3 className="font-semibold text-sm text-blue-700 uppercase tracking-wide">File A (Source)</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Unique Identifier (e.g., Transaction ID)</label>
              <Select value={idKeyA} onValueChange={setIdKeyA}>
                <SelectTrigger><SelectValue placeholder="Select ID column" /></SelectTrigger>
                <SelectContent>
                  {headersA.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Amount Value (e.g., Net Amount)</label>
              <Select value={amountKeyA} onValueChange={setAmountKeyA}>
                <SelectTrigger><SelectValue placeholder="Select Amount column" /></SelectTrigger>
                <SelectContent>
                  {headersA.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* File B Mapping */}
        <div className="space-y-4 p-4 bg-green-50/50 rounded-lg border border-green-100">
          <h3 className="font-semibold text-sm text-green-700 uppercase tracking-wide">File B (Target)</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Unique Identifier (e.g., Order Ref)</label>
              <Select value={idKeyB} onValueChange={setIdKeyB}>
                <SelectTrigger><SelectValue placeholder="Select ID column" /></SelectTrigger>
                <SelectContent>
                  {headersB.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Amount Value (e.g., Total Paid)</label>
              <Select value={amountKeyB} onValueChange={setAmountKeyB}>
                <SelectTrigger><SelectValue placeholder="Select Amount column" /></SelectTrigger>
                <SelectContent>
                  {headersB.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="flex justify-between pt-4">
          <Button variant="outline" onClick={onBack}>Back to Upload</Button>
          <Button 
            disabled={!isFormValid} 
            onClick={() => onStartReconciliation({ idKeyA, amountKeyA, idKeyB, amountKeyB })}
            className="gap-2"
          >
            Start Reconciliation <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
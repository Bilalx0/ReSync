"use client";

import { useState } from "react";
import Papa from "papaparse";
import { UploadZone } from "@/components/UploadZone";
import { ColumnMapper } from "@/components/ColumnMapper";
import { UpgradeModal } from "@/components/UpgradeModal";
import { ReconciliationHistory } from "@/components/ReconciliationHistory";
import { reconcileData, ReconciliationResult } from "@/lib/reconcile";
import { countCsvRows } from "@/lib/csv-utils";
import { FREE_TIER_ROW_LIMIT } from "@/lib/subscription";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Download, ArrowLeft } from "lucide-react";

interface UploadedFile {
    file: File;
    headers: string[];
}

export default function DashboardPage() {
    const [step, setStep] = useState<"upload" | "map" | "processing" | "results">("upload");
    const [fileA, setFileA] = useState<UploadedFile | null>(null);
    const [fileB, setFileB] = useState<UploadedFile | null>(null);
    const [result, setResult] = useState<ReconciliationResult | null>(null);
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);
    const [upgradeData, setUpgradeData] = useState({ totalRows: 0, limit: FREE_TIER_ROW_LIMIT });

    const handleFilesReady = (a: UploadedFile, b: UploadedFile) => {
        setFileA(a);
        setFileB(b);
        setStep("map");
    };

    const handleStartReconciliation = async (mapping: {
        idKeyA: string;
        amountKeyA: string;
        idKeyB: string;
        amountKeyB: string;
    }) => {
        if (!fileA || !fileB) return;

        setStep("processing");

        try {
            // Count rows efficiently before full parse
            const [rowsA, rowsB] = await Promise.all([
                countCsvRows(fileA.file),
                countCsvRows(fileB.file),
            ]);
            const totalRows = rowsA + rowsB;

            // Check subscription limit
            const limitRes = await fetch("/api/reconcile/check-limit", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ totalRows }),
            });

            const limitData = await limitRes.json();

            if (!limitData.isAllowed) {
                setUpgradeData({ totalRows, limit: limitData.limit });
                setShowUpgradeModal(true);
                setStep("map"); // Go back to mapping so user can try again after upgrade
                return;
            }

            // Parse full files
            const parseFile = (file: File): Promise<Record<string, any>[]> => {
                return new Promise((resolve) => {
                    Papa.parse(file, {
                        header: true,
                        skipEmptyLines: true,
                        complete: (results) => resolve(results.data as Record<string, any>[]),
                    });
                });
            };

            const [dataA, dataB] = await Promise.all([parseFile(fileA.file), parseFile(fileB.file)]);

            // Run reconciliation
            const reconciliationResult = reconcileData(
                dataA,
                dataB,
                mapping.idKeyA,
                mapping.amountKeyA,
                mapping.idKeyB,
                mapping.amountKeyB
            );

            setResult(reconciliationResult);
            setStep("results");

            // Save to history (fire and forget)
            const discrepancyCount =
                reconciliationResult.summary.mismatched +
                reconciliationResult.summary.missingInB +
                reconciliationResult.summary.missingInA;

            // Save to history
            try {
                const saveRes = await fetch("/api/reconcile/save", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        fileNameA: fileA.file.name,
                        fileNameB: fileB.file.name,
                        totalRows,
                        discrepancies: discrepancyCount,
                    }),
                });

                if (!saveRes.ok) {
                    const errorData = await saveRes.json();
                    console.error("Failed to save history:", errorData);
                } else {
                    console.log("History saved successfully");
                }
            } catch (err) {
                console.error("Failed to save history:", err);
            }
        } catch (error) {
            console.error("Reconciliation error:", error);
            alert("An error occurred during reconciliation. Please try again.");
            setStep("map");
        }
    };

    const handleExportCSV = () => {
        if (!result) return;
        const discrepancies = result.results.filter((r) => r.status !== "MATCHED");
        const csvData = discrepancies.map((row) => ({
            ID: row.id,
            Status: row.status,
            "Amount (File A)": row.amountA,
            "Amount (File B)": row.amountB,
            Difference: row.diff,
        }));

        const csv = Papa.unparse(csvData);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", "reconciliation_discrepancies.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-5xl mx-auto space-y-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900">ReconcileFast</h1>
                        <p className="text-muted-foreground mt-1">Secure, client-side financial reconciliation.</p>
                    </div>
                    {step === "results" && (
                        <Button variant="outline" onClick={() => setStep("upload")} className="gap-2">
                            <ArrowLeft className="h-4 w-4" /> Start Over
                        </Button>
                    )}
                </div>

                {step === "upload" && (
                    <>
                        <UploadZone onFilesReady={handleFilesReady} />
                        <ReconciliationHistory />
                    </>
                )}

                {step === "map" && fileA && fileB && (
                    <ColumnMapper
                        headersA={fileA.headers}
                        headersB={fileB.headers}
                        onBack={() => setStep("upload")}
                        onStartReconciliation={handleStartReconciliation}
                    />
                )}

                {step === "processing" && (
                    <Card className="max-w-md mx-auto mt-20">
                        <CardContent className="flex flex-col items-center justify-center py-12 gap-4">
                            <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
                            <p className="text-lg font-medium">Crunching the numbers...</p>
                            <p className="text-sm text-muted-foreground">Processing entirely in your browser.</p>
                        </CardContent>
                    </Card>
                )}

                {step === "results" && result && (
                    <div className="space-y-6">
                        <div className="grid gap-4 md:grid-cols-4">
                            <Card>
                                <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Total Processed</CardTitle></CardHeader>
                                <CardContent><p className="text-2xl font-bold">{result.summary.totalProcessed}</p></CardContent>
                            </Card>
                            <Card className="border-green-200 bg-green-50/50">
                                <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-green-700">Exact Matches</CardTitle></CardHeader>
                                <CardContent><p className="text-2xl font-bold text-green-700">{result.summary.matched}</p></CardContent>
                            </Card>
                            <Card className="border-yellow-200 bg-yellow-50/50">
                                <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-yellow-700">Mismatches</CardTitle></CardHeader>
                                <CardContent><p className="text-2xl font-bold text-yellow-700">{result.summary.mismatched}</p></CardContent>
                            </Card>
                            <Card className="border-red-200 bg-red-50/50">
                                <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-red-700">Missing Records</CardTitle></CardHeader>
                                <CardContent><p className="text-2xl font-bold text-red-700">{result.summary.missingInB + result.summary.missingInA}</p></CardContent>
                            </Card>
                        </div>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle>Reconciliation Details</CardTitle>
                                <Button onClick={handleExportCSV} variant="default" className="gap-2">
                                    <Download className="h-4 w-4" /> Export Discrepancies
                                </Button>
                            </CardHeader>
                            <CardContent>
                                <div className="rounded-md border">
                                    <div className="relative w-full overflow-auto max-h-[400px]">
                                        <table className="w-full caption-bottom text-sm">
                                            <thead className="sticky top-0 bg-gray-50 border-b">
                                                <tr>
                                                    <th className="h-12 px-4 text-left align-middle font-medium">ID</th>
                                                    <th className="h-12 px-4 text-left align-middle font-medium">Status</th>
                                                    <th className="h-12 px-4 text-right align-middle font-medium">File A Amount</th>
                                                    <th className="h-12 px-4 text-right align-middle font-medium">File B Amount</th>
                                                    <th className="h-12 px-4 text-right align-middle font-medium">Difference</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {result.results.map((row, idx) => (
                                                    <tr key={idx} className="border-b transition-colors hover:bg-muted/50">
                                                        <td className="p-4 align-middle font-mono text-xs">{row.id}</td>
                                                        <td className="p-4 align-middle">
                                                            <Badge
                                                                variant={
                                                                    row.status === "MATCHED" ? "default" :
                                                                        row.status === "MISMATCH" ? "secondary" : "destructive"
                                                                }
                                                                className={
                                                                    row.status === "MATCHED" ? "bg-green-100 text-green-800 hover:bg-green-100" :
                                                                        row.status === "MISMATCH" ? "bg-yellow-100 text-yellow-800 hover:bg-yellow-100" :
                                                                            "bg-red-100 text-red-800 hover:bg-red-100"
                                                                }
                                                            >
                                                                {row.status.replace("_", " ")}
                                                            </Badge>
                                                        </td>
                                                        <td className="p-4 align-middle text-right">${row.amountA.toFixed(2)}</td>
                                                        <td className="p-4 align-middle text-right">${row.amountB.toFixed(2)}</td>
                                                        <td className={`p-4 align-middle text-right font-medium ${row.diff !== 0 ? "text-red-600" : "text-gray-500"}`}>
                                                            {row.diff !== 0 ? (row.diff > 0 ? "+" : "") + row.diff.toFixed(2) : "-"}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}
            </div>

            <UpgradeModal
                open={showUpgradeModal}
                onOpenChange={setShowUpgradeModal}
                totalRows={upgradeData.totalRows}
                limit={upgradeData.limit}
            />
        </div>
    );
}
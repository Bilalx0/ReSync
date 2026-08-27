"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { History, FileText, RefreshCw } from "lucide-react";

interface Reconciliation {
  id: string;
  fileNameA: string;
  fileNameB: string;
  totalRows: number;
  discrepancies: number;
  createdAt: string;
}

export function ReconciliationHistory() {
  const [history, setHistory] = useState<Reconciliation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/reconcile/history");
      if (res.ok) {
        const data = await res.json();
        setHistory(data.reconciliations);
      }
    } catch (error) {
      console.error("Failed to fetch history:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Recent Reconciliations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8 text-muted-foreground">
            Loading...
          </div>
        </CardContent>
      </Card>
    );
  }

  if (history.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Recent Reconciliations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
            <FileText className="h-10 w-10 mb-2 opacity-50" />
            <p className="text-sm">No reconciliations yet.</p>
            <p className="text-xs mt-1">Your completed checks will appear here.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <History className="h-5 w-5" />
          Recent Reconciliations
        </CardTitle>
        <Button variant="ghost" size="icon" onClick={fetchHistory}>
          <RefreshCw className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {history.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-3 rounded-lg border bg-white hover:bg-gray-50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-sm font-medium truncate">
                  <FileText className="h-4 w-4 text-blue-600 flex-shrink-0" />
                  <span className="truncate">{item.fileNameA}</span>
                  <span className="text-muted-foreground flex-shrink-0">vs</span>
                  <FileText className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span className="truncate">{item.fileNameB}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(item.createdAt).toLocaleDateString()} at{" "}
                  {new Date(item.createdAt).toLocaleTimeString()}
                </p>
              </div>
              <div className="flex items-center gap-3 ml-4 flex-shrink-0">
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">{item.totalRows} rows</p>
                  <Badge
                    variant={item.discrepancies === 0 ? "default" : "destructive"}
                    className={item.discrepancies === 0 ? "bg-green-100 text-green-800 hover:bg-green-100" : ""}
                  >
                    {item.discrepancies} {item.discrepancies === 1 ? "issue" : "issues"}
                  </Badge>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
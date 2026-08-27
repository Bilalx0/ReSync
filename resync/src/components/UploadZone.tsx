"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import Papa from "papaparse";
import { UploadCloud, FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface UploadedFile {
  file: File;
  headers: string[];
}

interface UploadZoneProps {
  onFilesReady: (fileA: UploadedFile, fileB: UploadedFile) => void;
}

export function UploadZone({ onFilesReady }: UploadZoneProps) {
  const [fileA, setFileA] = useState<UploadedFile | null>(null);
  const [fileB, setFileB] = useState<UploadedFile | null>(null);

  const parseHeaders = useCallback((file: File, setter: React.Dispatch<React.SetStateAction<UploadedFile | null>>) => {
  Papa.parse(file, {
    preview: 1, // Only read the first row
    header: true, // Tell PapaParse the first row is headers
    complete: (results) => {
      const headers = results.meta.fields || [];
      console.log("Parsed headers:", headers); // Debug log
      if (headers.length > 0) {
        setter({ file, headers });
      } else {
        console.error("No headers found in CSV");
      }
    },
    error: (error) => {
      console.error("CSV Parse Error:", error);
    },
  });
}, []);

  const onDropA = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles[0]) parseHeaders(acceptedFiles[0], setFileA);
  }, [parseHeaders]);

  const onDropB = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles[0]) parseHeaders(acceptedFiles[0], setFileB);
  }, [parseHeaders]);

  const { getRootProps: getRootPropsA, getInputProps: getInputPropsA, isDragActive: isDragA } = useDropzone({
    onDrop: onDropA,
    accept: { "text/csv": [".csv"] },
    maxFiles: 1,
  });

  const { getRootProps: getRootPropsB, getInputProps: getInputPropsB, isDragActive: isDragB } = useDropzone({
    onDrop: onDropB,
    accept: { "text/csv": [".csv"] },
    maxFiles: 1,
  });

  const isReady = fileA !== null && fileB !== null;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        {/* File A Dropzone */}
        <Card className={`border-2 transition-colors ${isDragA ? "border-blue-500 bg-blue-50" : "border-dashed border-gray-300"}`}>
          <CardContent className="p-6">
            {fileA ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="h-8 w-8 text-blue-600" />
                  <div>
                    <p className="font-medium text-sm truncate max-w-[200px]">{fileA.file.name}</p>
                    <p className="text-xs text-muted-foreground">{(fileA.file.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setFileA(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div {...getRootPropsA()} className="flex flex-col items-center justify-center py-8 text-center cursor-pointer">
                <input {...getInputPropsA()} />
                <UploadCloud className="h-10 w-10 text-muted-foreground mb-3" />
                <p className="text-sm font-medium">Drop Bank Statement (File A)</p>
                <p className="text-xs text-muted-foreground mt-1">or click to browse .csv</p>
              </div>
                )}
          </CardContent>
        </Card>

        {/* File B Dropzone */}
        <Card className={`border-2 transition-colors ${isDragB ? "border-green-500 bg-green-50" : "border-dashed border-gray-300"}`}>
          <CardContent className="p-6">
            {fileB ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="h-8 w-8 text-green-600" />
                  <div>
                    <p className="font-medium text-sm truncate max-w-[200px]">{fileB.file.name}</p>
                    <p className="text-xs text-muted-foreground">{(fileB.file.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setFileB(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div {...getRootPropsB()} className="flex flex-col items-center justify-center py-8 text-center cursor-pointer">
                <input {...getInputPropsB()} />
                <UploadCloud className="h-10 w-10 text-muted-foreground mb-3" />
                <p className="text-sm font-medium">Drop Ledger / Target (File B)</p>
                <p className="text-xs text-muted-foreground mt-1">or click to browse .csv</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {isReady && (
        <div className="flex justify-center">
          <Button 
            size="lg" 
            className="w-full md:w-auto px-8"
            onClick={() => onFilesReady(fileA!, fileB!)}
          >
            Continue to Column Mapping
          </Button>
        </div>
      )}
    </div>
  );
}
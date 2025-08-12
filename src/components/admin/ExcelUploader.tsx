import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import * as XLSX from "xlsx";

export type ParsedAluno = { ROLLNO: string; CLASS: string; NAME: string };

export function ExcelUploader({ onParsed }: { onParsed: (rows: ParsedAluno[]) => void }) {
  const [rows, setRows] = useState<ParsedAluno[]>([]);

  const handleFile = async (file: File) => {
    const data = await file.arrayBuffer();
    const wb = XLSX.read(data);
    const wsname = wb.SheetNames[0];
    const ws = wb.Sheets[wsname];
    const json = XLSX.utils.sheet_to_json<ParsedAluno>(ws, { defval: "" });
    setRows(json);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Input type="file" accept=".xlsx,.xls" onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }} />
        <Button variant="secondary" disabled={!rows.length} onClick={() => onParsed(rows)}>
          Importar {rows.length ? `(${rows.length})` : ""}
        </Button>
      </div>

      {rows.length > 0 && (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ROLLNO</TableHead>
                <TableHead>CLASS</TableHead>
                <TableHead>NAME</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.slice(0, 10).map((r, idx) => (
                <TableRow key={idx}>
                  <TableCell>{r.ROLLNO}</TableCell>
                  <TableCell>{r.CLASS}</TableCell>
                  <TableCell>{r.NAME}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <p className="p-2 text-xs text-muted-foreground">Mostrando 10 primeiras linhas para pré-visualização.</p>
        </div>
      )}
    </div>
  );
}

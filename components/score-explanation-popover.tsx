"use client";

import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover";

export function ScoreExplanationPopover({
  explanation,
  factors
}: {
  explanation: string;
  factors: Record<string, unknown>;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          className="h-8 w-8 rounded-full p-0 text-muted-foreground"
          aria-label="顯示分數說明"
        >
          <Info className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end">
        <div className="space-y-3">
          <p className="font-medium">分數說明</p>
          <p className="text-sm text-muted-foreground">{explanation}</p>
          <pre className="overflow-auto rounded-lg bg-slate-950 p-3 text-xs text-slate-100">
            {JSON.stringify(factors, null, 2)}
          </pre>
        </div>
      </PopoverContent>
    </Popover>
  );
}

"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type FilterField = {
  name: string;
  label: string;
  type?: "text" | "select";
  options?: { label: string; value: string }[];
  placeholder?: string;
};

type FilterValues = Record<string, string>;

export function FilterBar({
  path,
  fields,
  defaults
}: {
  path: string;
  fields: FilterField[];
  defaults: Record<string, string | undefined>;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const form = useForm<FilterValues>({
    defaultValues: Object.fromEntries(
      fields.map((field) => [field.name, defaults[field.name] ?? ""])
    )
  });

  const onSubmit = form.handleSubmit((values: FilterValues) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(values).forEach(([key, value]) => {
      if (!value) {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    });

    const query = params.toString();
    router.push((query ? `${path}?${query}` : path) as never);
  });

  return (
    <form
      onSubmit={onSubmit}
      className="grid gap-3 rounded-xl border bg-white/90 p-4 md:grid-cols-2 xl:grid-cols-6"
    >
      {fields.map((field) => (
        <label key={field.name} className="space-y-1 text-sm">
          <span className="font-medium text-muted-foreground">{field.label}</span>
          {field.type === "select" ? (
            <select
              {...form.register(field.name)}
              className={cn(
                "flex h-10 w-full rounded-lg border bg-white px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              )}
            >
              <option value="">全部</option>
              {field.options?.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          ) : (
            <Input placeholder={field.placeholder} {...form.register(field.name)} />
          )}
        </label>
      ))}
      <div className="flex items-end gap-2">
        <Button type="submit" className="w-full md:w-auto">
          套用篩選
        </Button>
      </div>
    </form>
  );
}

declare module "react-hook-form" {
  import type * as React from "react";

  export interface UseFormRegisterReturn {
    name: string;
    onBlur: React.FocusEventHandler;
    onChange: React.ChangeEventHandler;
    ref: React.RefCallback<Element>;
  }

  export interface UseFormReturn<TFieldValues extends Record<string, string>> {
    register: (name: keyof TFieldValues | string) => UseFormRegisterReturn;
    handleSubmit: (
      onValid: (values: TFieldValues) => void
    ) => (event?: React.BaseSyntheticEvent) => void;
  }

  export function useForm<TFieldValues extends Record<string, string>>(options?: {
    defaultValues?: Partial<TFieldValues>;
  }): UseFormReturn<TFieldValues>;
}

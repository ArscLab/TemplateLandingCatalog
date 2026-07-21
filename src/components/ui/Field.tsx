import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

export type FieldType = "text" | "tel" | "email" | "textarea" | "checkbox";

type FieldOwnProps = {
  label: string;
  name: string;
  type?: FieldType;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
};

export type FieldProps = FieldOwnProps &
  Omit<ComponentPropsWithoutRef<"input">, keyof FieldOwnProps | "type">;

const controlClasses =
  "w-full rounded-md border border-input bg-background px-3 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50";

/* CMP-03 — Field. Un único componente cubre text/tel/email/textarea/checkbox
   (contrato del paso). Error accesible: role="alert" + aria-invalid +
   aria-describedby enlazado a hint y/o error. */
export function Field({
  label,
  name,
  type = "text",
  error,
  hint,
  required,
  className,
  id,
  ...rest
}: FieldProps) {
  const fieldId = id ?? name;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  const supportText = error ? (
    <p id={errorId} role="alert" className="text-xs text-destructive">
      {error}
    </p>
  ) : hint ? (
    <p id={hintId} className="text-xs text-muted-foreground">
      {hint}
    </p>
  ) : null;

  if (type === "checkbox") {
    return (
      <div className={cn("flex flex-col gap-1.5", className)}>
        <div className="flex items-center gap-2">
          <input
            id={fieldId}
            name={name}
            type="checkbox"
            required={required}
            aria-invalid={!!error || undefined}
            aria-describedby={describedBy}
            className={cn(
              "h-5 w-5 shrink-0 rounded border-input bg-background text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
              error && "border-destructive",
            )}
            {...rest}
          />
          <label htmlFor={fieldId} className="text-sm text-foreground">
            {label}
            {required ? (
              <span aria-hidden="true" className="text-destructive">
                {" "}
                *
              </span>
            ) : null}
          </label>
        </div>
        {supportText}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={fieldId} className="text-sm font-medium text-foreground">
        {label}
        {required ? (
          <span aria-hidden="true" className="text-destructive">
            {" "}
            *
          </span>
        ) : null}
      </label>
      {type === "textarea" ? (
        <textarea
          id={fieldId}
          name={name}
          required={required}
          rows={4}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy}
          className={cn(controlClasses, "h-auto min-h-24 py-2", error && "border-destructive")}
          {...(rest as ComponentPropsWithoutRef<"textarea">)}
        />
      ) : (
        <input
          id={fieldId}
          name={name}
          type={type}
          required={required}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy}
          className={cn(controlClasses, "h-11", error && "border-destructive")}
          {...rest}
        />
      )}
      {supportText}
    </div>
  );
}

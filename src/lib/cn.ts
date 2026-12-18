type ClassValue = string | number | false | null | undefined;

/** Joins truthy class names. Tailwind utilities are authored not to collide. */
export function cn(...values: ClassValue[]): string {
  return values.filter(Boolean).join(" ");
}

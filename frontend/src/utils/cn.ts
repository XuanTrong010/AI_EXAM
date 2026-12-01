/**
 * Tiện ích nối className đơn giản, tránh thêm dependency thừa.
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

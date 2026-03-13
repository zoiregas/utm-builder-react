// src/lib/url.ts
import type { FormValues } from './schema';

export function buildUtmUrl(values: FormValues): string {
  const url = new URL(values.baseUrl);

  // Normalize UTM values (lowercase is common)
  const set = (k: string, v?: string) => {
    if (typeof v === 'string' && v.trim().length > 0) {
      url.searchParams.set(k, v.trim().toLowerCase());
    }
  };
  const pad2 = (n: number) => String(n).padStart(2, '0');
  if (values.utm_launch_month) {
    const m = parseInt(values.utm_launch_month, 10);
    if (m >= 1 && m <= 12) url.searchParams.set('utm_launch_month', pad2(m));
  }
  if (values.utm_launch_year) {
    const y = values.utm_launch_year.replace(/\D/g, '');
    if (y.length === 4) url.searchParams.set('utm_launch_year', y);

  }

  set('utm_source', values.utm_source);
  set('utm_medium', values.utm_medium);
  set('utm_campaign', values.utm_campaign);
  set('utm_effort_type', values.utm_effort_type);
  set('utm_region', values.utm_region);
  set('utm_language', values.utm_language);
  set('utm_sub_region', values.utm_sub_region);
  set('utm_country', values.utm_country);

  set('utm_term', values.utm_term);
  set('utm_content', values.utm_content);
  set('utm_promotional_code', values.utm_content);
  set('utm_major', values.utm_content);
  set('utm_product_line', values.utm_product_line);

  
  set('utm_mcc', values.utm_mcc);
  set('utm_intent', values.utm_intent);
  set('utm_branch_code', values.utm_branch_code);

  return url.toString();
}
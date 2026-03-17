/* src/lib/url.test.ts */
import { describe, it, expect } from 'vitest';
import { buildUtmUrl } from './url';

// Verifies: host lowercased, UTM values lowercased, unrelated params preserved, path casing preserved.
it('decodes &amp; in baseUrl to prevent amp;key params', () => {
  const url = buildUtmUrl({
    baseUrl: 'https://mx.hach.com/.../product?id=62337712993&amp;callback=pf',
    utm_source: 'GOOGLE',
    utm_medium: '',
    utm_campaign: '',
    utm_effort_type: '',
    utm_region: '',
    utm_language: '',
    utm_sub_region: '',
    utm_country: '',
    utm_launch_month: '',
    utm_launch_year: '',
    utm_term: '',
    utm_content: '',
    utm_promotional_code: '',
    utm_major: '',
    utm_product_line: '',
    utm_mcc: '',
    utm_branch_code: '',
  });

  const parsed = new URL(url);
  expect(parsed.searchParams.get('id')).toBe('62337712993');
  expect(parsed.searchParams.get('callback')).toBe('pf');
  expect(parsed.searchParams.get('amp;callback')).toBeNull(); // ensure the bug does not occur
  expect(parsed.searchParams.get('utm_source')).toBe('google');
});

it('preserves existing query and appends utm with &', () => {
  const url = buildUtmUrl({
    baseUrl: 'https://mx.hach.com/.../product?id=62337712993&callback=pf',
    utm_source: 'GOOGLE',
    utm_medium: '',
    utm_campaign: '',
    utm_effort_type: '',
    utm_region: '',
    utm_language: '',
    utm_sub_region: '',
    utm_country: '',
    utm_launch_month: '',
    utm_launch_year: '',
    utm_term: '',
    utm_content: '',
    utm_promotional_code: '',
    utm_major: '',
    utm_product_line: '',
    utm_mcc: '',
    utm_branch_code: '',
  });

  expect((url.match(/\?/g) || []).length).toBe(1);   // only one '?'
  const parsed = new URL(url);
  expect(parsed.searchParams.get('id')).toBe('62337712993');
  expect(parsed.searchParams.get('callback')).toBe('pf');
  expect(parsed.searchParams.get('utm_source')).toBe('google');
});


it('appends UTM params with & when baseUrl already has ?', () => {
  const url = buildUtmUrl({
    baseUrl: 'https://example.com/page?VendorParam=KeepThisCase',
    utm_source: 'GOOGLE',
    utm_medium: '',
    utm_campaign: '',
    utm_effort_type: '',
    utm_region: '',
    utm_language: '',
    utm_sub_region: '',
    utm_country: '',
    utm_launch_month: '',
    utm_launch_year: '',
    utm_term: '',
    utm_content: '',
    utm_promotional_code: '',
    utm_major: '',
    utm_product_line: '',
    utm_mcc: '',
    utm_branch_code: '',
  });

  // Assert no duplicate '?'
  expect(url).toMatch(/\?/);             // has a query
  expect((url.match(/\?/g) || []).length).toBe(1); // only one '?'

  const parsed = new URL(url);
  expect(parsed.searchParams.get('VendorParam')).toBe('KeepThisCase');
  expect(parsed.searchParams.get('utm_source')).toBe('google');
});

describe('buildUtmUrl – URL casing rules', () => {
  it('lowercases hostname and all UTM values', () => {
    const url = buildUtmUrl({
      baseUrl: 'HTTPS://EXAMPLE.COM/Some/Path',

      utm_source: 'GoOgLe',
      utm_medium: 'EMAIL',
      utm_campaign: 'Spring_Launch',
      utm_effort_type: 'Variant_A',
      utm_region: 'NA',
      utm_language: 'EN',
      utm_sub_region: 'NorthWest',
      utm_country: 'US',

      utm_launch_month: '11',
      utm_launch_year: '2026',

      utm_term: 'BIG_TERM',
      utm_content: 'HERO-BANNER',
      
      utm_promotional_code: 'SAVE20',
      utm_major: 'MAJORX',
      utm_product_line: 'LINEABC',

      utm_mcc: 'IIB',
      utm_branch_code: 'DENVER01',
    });

    const parsed = new URL(url);

    // Host should be lowercased
    expect(parsed.hostname).toBe('example.com');

    // Path casing should NOT be changed (important!)
    expect(parsed.pathname).toBe('/Some/Path');

    // UTM values should all be lowercase
    expect(parsed.searchParams.get('utm_source')).toBe('google');
    expect(parsed.searchParams.get('utm_medium')).toBe('email');
    expect(parsed.searchParams.get('utm_campaign')).toBe('spring_launch');
    expect(parsed.searchParams.get('utm_effort_type')).toBe('variant_a');
    expect(parsed.searchParams.get('utm_region')).toBe('na');
    expect(parsed.searchParams.get('utm_language')).toBe('en');
    expect(parsed.searchParams.get('utm_sub_region')).toBe('northwest');
    expect(parsed.searchParams.get('utm_country')).toBe('us');

    expect(parsed.searchParams.get('utm_term')).toBe('big_term');
    expect(parsed.searchParams.get('utm_content')).toBe('hero-banner');
    expect(parsed.searchParams.get('utm_promotional_code')).toBe('save20');
    expect(parsed.searchParams.get('utm_major')).toBe('majorx');
    expect(parsed.searchParams.get('utm_product_line')).toBe('lineabc');

    expect(parsed.searchParams.get('utm_mcc')).toBe('iib');
    expect(parsed.searchParams.get('utm_branch_code')).toBe('denver01');
  });

  it('does NOT lowercase unrelated query parameters', () => {
    const url = buildUtmUrl({
      baseUrl: 'https://example.com/page?VendorParam=KeepThisCase',
      utm_source: 'GOOGLE',
      utm_medium: '',
      utm_campaign: '',
      utm_effort_type: '',
      utm_region: '',
      utm_language: '',
      utm_sub_region: '',
      utm_country: '',
      utm_launch_month: '',
      utm_launch_year: '',
      utm_term: '',
      utm_content: '',
      utm_promotional_code: '',
      utm_major: '',
      utm_product_line: '',
      utm_mcc: '',
      utm_branch_code: '',
    });

    const parsed = new URL(url);

    // UTM should be lowercased
    expect(parsed.searchParams.get('utm_source')).toBe('google');

    // Non-UTM params should be preserved
    expect(parsed.searchParams.get('VendorParam')).toBe('KeepThisCase');
  });
});
/* src/lib/url.test.ts */
import { describe, it, expect } from 'vitest';
import { buildUtmUrl } from './url';

// ✅ helper for "no branch code selected"
const NONE = undefined;

//
// 1) AMPERSAND / HTML ENTITY TESTS
//
it('decodes &amp;amp; in baseUrl to prevent amp;key params', () => {
  const url = buildUtmUrl({
    baseUrl: 'https://mx.hach.com/.../product?id=62337712993&amp;amp;callback=pf',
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
    utm_branch_code: NONE,                   // ✅ union-compatible
  });

  const parsed = new URL(url);
  expect(parsed.searchParams.get('id')).toBe('62337712993');
  expect(parsed.searchParams.get('callback')).toBe('pf');
  expect(parsed.searchParams.get('amp;callback')).toBeNull();
  expect(parsed.searchParams.get('utm_source')).toBe('google');
});

it('preserves existing query and appends utm with &amp;', () => {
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
    utm_branch_code: NONE,                   // ✅ union-compatible
  });

  expect((url.match(/\?/g) || []).length).toBe(1);
  const parsed = new URL(url);
  expect(parsed.searchParams.get('id')).toBe('62337712993');
  expect(parsed.searchParams.get('callback')).toBe('pf');
  expect(parsed.searchParams.get('utm_source')).toBe('google');
});

it('appends UTM params with &amp; when baseUrl already has ?', () => {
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
    utm_branch_code: NONE,                   // ✅ union-compatible
  });

  expect(url).toMatch(/\?/);
  expect((url.match(/\?/g) || []).length).toBe(1);

  const parsed = new URL(url);
  expect(parsed.searchParams.get('VendorParam')).toBe('KeepThisCase');
  expect(parsed.searchParams.get('utm_source')).toBe('google');
});


//
// 2) CASING RULES (Hostname, Path, UTM)
//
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

      // ✅ NUMERIC MODE with required `category: undefined`
      utm_branch_code: {
        mode: "number",
        numericCode: 42,
        category: undefined,          // ✅ required by union shape
      },
    });

    const parsed = new URL(url);

    expect(parsed.hostname).toBe('example.com');
    expect(parsed.pathname).toBe('/Some/Path');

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

    // ✅ numeric mode must stringify number
    expect(parsed.searchParams.get('utm_branch_code')).toBe('42');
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
      utm_branch_code: NONE,        // ✅ union-compatible
    });

    const parsed = new URL(url);

    expect(parsed.searchParams.get('utm_source')).toBe('google');
    expect(parsed.searchParams.get('VendorParam')).toBe('KeepThisCase');
  });
});

//
// 3) NUMERIC MODE — NaN placeholder behavior
//
it('handles numeric mode placeholder (NaN) correctly', () => {
  const url = buildUtmUrl({
    baseUrl: 'https://example.com/test',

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

    // ✅ numeric placeholder (RHF valueAsNumber empty input → NaN)
    utm_branch_code: {
      mode: "number",
      numericCode: NaN,
      category: undefined,
    },
  });

  const parsed = new URL(url);

  // ✅ The placeholder (NaN) should NOT appear in the URL
  expect(parsed.searchParams.has('utm_branch_code')).toBe(false);
});

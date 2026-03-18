# UTM Form Schema – Developer Documentation

This document describes the data contract, validation rules, naming conventions, and URL construction logic used by the UTM Builder application. It serves as the authoritative reference for developers, QA engineers, and stakeholders.

---

# 1. Purpose

The UTM Form Schema defines the structure of all UTM-related data used in the application.  
It ensures:

- data consistency  
- strict validation  
- safe URL construction  
- predictable analytics behavior  
- future scalability of taxonomy and schema versions  

All validation is performed using Zod (`schema.ts`), and the canonical contract is expressed in `schema.json` (DAO-style).

---

# 2. Schema Structure

## Required Fields
These values must be provided by the user.

```
baseUrl
utm_source
utm_medium
utm_campaign
utm_effort_type
utm_region
utm_language
utm_launch_month
utm_launch_year
```

## Optional Fields
These values may be omitted (empty string or `undefined` are allowed).

```
utm_sub_region
utm_country
utm_term
utm_content
utm_promotional_code
utm_major
utm_product_line
utm_mcc
utm_branch_code
```

## Branch Code Union
`utm_branch_code` may take one of three shapes:

```
undefined

{ mode: "category", category: string, numericCode: undefined }

{ mode: "number", numericCode: number | NaN, category: undefined }
```

Only one mode is permitted at a time.

---

# 3. Validation Rules (Zod – Source of Truth)

## 3.1 Token Fields  
Applies to:

```
utm_source
utm_medium
utm_campaign
utm_effort_type
utm_term
utm_content
utm_promotional_code
utm_major
utm_product_line
```

### Allowed characters:
```
A–Z
a–z
0–9
-
_
```

### Disallowed:
- spaces  
- punctuation  
- CSS strings or HTML-like strings  
- emojis  
- mixed whitespace  
- special characters  

### Pattern:
```
^[A-Za-z0-9_-]*$
```

### Length Limits:
```
utm_campaign ............... max 64
utm_term ................... max 64
utm_content ................ max 64

utm_source ................. max 32
utm_promotional_code ....... max 32
utm_major .................. max 32
utm_product_line ........... max 32
```

### Empty Values  
All optional fields must accept `""` and `undefined`.

---

## 3.2 Base URL Rules

`baseUrl` is a valid URL string with:

### Rules:
- Must remain case-sensitive (hostname lowercased, *pathname preserved*)  
- Cleans HTML entities inserted by CMS (“amp;amp” sequences)  
- Preserves existing vendor query parameters  
- Parses and appends UTM parameters without altering vendor parameters  

### Example:
```
HTTPS://Example.com/Some/Path
→ https://example.com/Some/Path
```

Hostname is normalized; path casing is preserved.

---

## 3.3 Regional Taxonomy Rules

### Region `value` convention:
Multi-word regions use `+` between words.

Examples:
```
"Greater China"      → "greater+china"
"Latin America"      → "latin+america"
"NAM"                → "nam"
"Asia"               → "asia"
"EMEA"               → "emea"
```

### Reasoning:
- Mirrors standard GA/Ads behavior where `+` is preserved in query values
- Avoids ambiguity introduced by spaces
- Avoids snake_case proliferation in analytics systems
- Ensures region values remain readable and reversible

---

# 4. URL Builder Specification

The builder (`url.ts`) performs final normalization.

### Rules:

## 4.1 Hostname
- Always lowercased

## 4.2 Pathname
- Casing preserved exactly as typed

## 4.3 Query Parameters

### UTM parameters:
- Always lowercased  
- Added only when non-empty  
- Never duplicated  
- Appended using `URLSearchParams`

### Vendor parameters:
- Never lowercased  
- Never altered  
- Preserved exactly as provided  

### Examples:
```
VendorParam=ABC123  → preserved
UTM_SOURCE=Email     → converted to utm_source=email
```

---

# 5. Acceptance Criteria

### ✅ Required fields must validate in Zod  
RHF has no maxLength validation; all final enforcement comes from Zod.

### ✅ Optional fields must accept "" and undefined  
Zod `.optional().or(z.literal(""))` is required.

### ✅ Token fields must sanitize input on type  
Front-end strips invalid characters via `onInput`.

### ✅ Region values must use `+` notation  
This is enforced at the taxonomy level, not during validation.

### Sub-Region
• Optional field.
• Defined in taxonomy.json under "sub_region".
• Value uses lowercase with plus signs for multi-word names (e.g., "north+america").
• Label provides human-readable display (e.g., "North America").

### ✅ URL builder must:
- preserve vendor parameters  
- lowercase UTM parameters  
- leave baseUrl path casing untouched  
- remove empty/undefined UTM values  
- interpret NaN in numeric mode as “no branch code”  

### ✅ Tests must validate:
- length constraints  
- pattern constraints  
- optional-field behavior  
- branch code union shape  
- URL entity normalization  
- vendor param casing retention  
- correct UTM lowercasing  

---

# 6. Developer Notes

- All validation behavior is centralized in `schema.ts`  
- Only sanitization lives in the React input fields  
- Never use HTML `maxLength` (blocks Zod validation)  
- Always place field-specific logic in the schema, not the UI  
- Taxonomy updates should remain backward compatible  
- Tests should use the zod test helpers (`expectSuccess`, `expectFailure`, etc.)

---

# 7. Contributing

When modifying schema rules:

1. Update `schema.json` (canonical definition)  
2. Update `schema.ts`  
3. Update taxonomy values where needed  
4. Add or update tests  
5. Confirm no HTML5 validation is interfering  
6. Document any new behavioral rules here  

---

# 8. Versioning

Schema changes should be versioned when:

- introducing new required fields  
- modifying allowed patterns  
- modifying taxonomy structure  
- changing URL casing behavior  
- altering branch code union logic  

---

# 9. License

Internal, proprietary use only.
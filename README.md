Absolutely — here is the **final README.md**, cleanly formatted *specifically for Markdown*, with no emoji sections, no UI fluff, no indenting issues, and fully GitHub‑compatible.

You can paste this **exactly as-is** into `README.md`.

***

# UTM Builder (React + Vite + TypeScript)

A lightweight React application for generating clean, consistent UTM URLs.  
The app uses schema validation, structured taxonomy, and predictable casing rules to ensure all URLs are analytics‑ready.

***

## Features

*   URL generation using the native `URL` API
*   Lowercases hostname and all UTM values
*   Preserves pathname casing
*   Only lowercases known UTM parameters (vendor parameters stay untouched)
*   Schema validation with Zod
*   Tailwind CSS styling
*   Includes taxonomy-backed enums (MCC, product line, major, etc.)
*   Unit tests using Vitest

***

## Tech Stack

*   React 18
*   TypeScript
*   Vite
*   Tailwind CSS
*   Zod
*   Vitest
*   ESLint

***

## Schema Overview

### Website URL

    baseUrl (required)

### Campaign Details

    utm_source (required)
    utm_medium (required)
    utm_campaign (required)
    utm_effort_type (required)

### Regional Details

    utm_region (required)
    utm_language (required)
    utm_sub_region
    utm_country

### Timeframe

    utm_launch_month (required)
    utm_launch_year  (required)

### Additional

    utm_term
    utm_content
    utm_promotional_code
    utm_major
    utm_product_line

### Conditional

    utm_mcc
    utm_branch_code

***

## URL Construction Rules

### Hostname

*   Always lowercased  
    Example:
        HTTPS://EXAMPLE.COM → example.com

### Pathname

*   Path casing is preserved
        /Some/Path → /Some/Path

### Query Parameters

*   Only defined UTM keys are lowercased
*   Vendor parameters retain their original casing
*   Empty or undefined fields are not appended

### UTM Keys Affected by Lowercasing

    utm_source
    utm_medium
    utm_campaign
    utm_effort_type
    utm_region
    utm_language
    utm_sub_region
    utm_country
    utm_launch_month
    utm_launch_year
    utm_term
    utm_content
    utm_promotional_code
    utm_major
    utm_product_line
    utm_mcc
    utm_branch_code

***

## Getting Started

### Install Dependencies

```bash
npm install
```

### Start the Development Server

```bash
npm run dev
```

### Create a Production Build

```bash
npm run build
```

### Preview the Build

```bash
npm run preview
```

***

## Project Structure

    src/
      components/          UI components
      lib/
        url.ts             URL construction logic
        schema.ts          Zod schema for inputs
        enums/             taxonomy-backed values
      data/
        taxonomy.json      controlled vocab definitions
      styles/
        app.css            Tailwind entry file

***

## Testing (Vitest)

Unit tests validate:

*   Hostname normalization
*   Pathname casing preservation
*   UTM parameter lowercasing
*   Correct mapping for promo and conditional fields
*   Vendor parameter case preservation

### Run All Tests

```bash
npm test
```

### Run a Specific Test File

```bash
npx vitest run src/lib/url.test.ts
```

### Run a Test by Name

```bash
npx vitest -t "URL casing rules"
```

***

## Linting

```bash
npm run lint
```

***

## Available Scripts

```bash
npm run dev        # Start development server
npm run build      # Type-check and build for production
npm run preview    # Preview the production build
npm run lint       # Run ESLint
npm test           # Run all unit tests
```

***

## Contributing

1.  Create a new branch
2.  Add or update tests where necessary
3.  Run `npm run lint` and `npm test`
4.  Open a pull request

***

## License

Proprietary – internal use only.



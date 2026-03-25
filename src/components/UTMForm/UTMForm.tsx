// src/components/UTMForm/UTMForm.tsx
import { useEffect, forwardRef, useImperativeHandle, useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast, { Toaster } from "react-hot-toast";
import { schema, type FormValues } from "../../lib/schema";
import { buildUtmUrl } from "../../lib/url";
import taxonomy from "../../data/taxonomy.json";
import { MCCField } from "@/components/UTMForm/MCCField";
import { GeneratedUrlCard } from "./GeneratedUrlCard";
import { BranchCodeField } from "@/components/UTMForm/BranchCodeField";
import { FormLabelWithHelp } from "./FormLabelWithHelp";
import { getCountriesForSubRegion } from "@/lib/getCountriesForSubRegion";
import { loadCountries } from "@/lib/loadCountries";
import { intentMap } from "@/lib/intentMap";
import type { CountryRecord } from "@/lib/loadCountries";
import { buildOn24Url } from "@/lib/on24";


interface CountryOption { // interface is like a form template
  normalized: string;
  original: string;
}

export type UTMFormHandle = { reset: () => void };

const UTMForm = forwardRef<UTMFormHandle>(function UTMForm(_props, ref) {
  // -------------------------------------------------------------
  // ✅ 1. Local component state
  // -------------------------------------------------------------
  const [subRegion, setSubRegion] = useState<string | null>(null);
  const [country, setCountry] = useState<string | null>(null);
  const [countryOptions, setCountryOptions] = useState<CountryOption[]>([]);

  // -------------------------------------------------------------
  // ✅ 2. React Hook Form setup — must come BEFORE using watch()
  // ✅ UTMForm internally creates its own useForm() instance here
  // -------------------------------------------------------------
  const methods = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onChange",
    reValidateMode: "onChange",
    shouldUseNativeValidation: false,
    criteriaMode: "all",
    shouldFocusError: true,
    shouldUnregister: true,
    defaultValues: {
      baseUrl: "https://example.com/landing",
      utm_source: undefined,
      utm_medium: undefined,
      utm_campaign: undefined,
      utm_effort_type: undefined,
      utm_region: undefined,
      utm_language: undefined,
      utm_launch_month: undefined,
      utm_launch_year: undefined,

      // optional fields
      utm_sub_region: undefined,
      utm_country: undefined,
      utm_term: undefined,
      utm_content: undefined,
      utm_promotional_code: undefined,
      utm_major: undefined,
      utm_product_line: undefined,
      utm_mcc: [],   // ✅ required
      utm_branch_code: undefined,
      utm_intent: undefined,
    },
  });

  // Extract RHF helpers
  const { watch, setValue, getValues } = methods;

  // -------------------------------------------------------------
  // ✅ 3. Intent dynamic logic
  // -------------------------------------------------------------
  const medium = watch("utm_medium");
  const intentOptions = medium ? intentMap[medium] : null;
  const source = watch("utm_source");
  const campaign = watch("utm_campaign");
  const isOn24Ready = source && medium && campaign;

  const handleCopyOn24 = async () => {
    const fullUrl = buildUtmUrl(getValues()); 
    const cleaned = buildOn24Url(fullUrl); 
    await navigator.clipboard.writeText(cleaned);

  };
  // Clear intent when Medium changes
  useEffect(() => {
    setValue("utm_intent", "");
  }, [medium, setValue]);


  useEffect(() => {
    console.log("✅ MEDIUM VALUE RECEIVED:", medium);
  }, [medium]);

  // ✅ Load full CSV list on mount
  useEffect(() => {
    async function loadAllCountriesOnMount() {
      const records = await loadCountries(); // ✅ correct CSV loader

      const all = records.map((r: CountryRecord) => ({
        normalized: r.normalized,
        original: r.original
      })).sort((a, b) => a.original.localeCompare(b.original));

      setCountryOptions(all);

    }

    loadAllCountriesOnMount();
  }, []);

  // ✅ Reload full list whenever sub-region becomes empty (e.g., after reset)
  useEffect(() => {
    const sub = watch("utm_sub_region");

    if (!sub) {
      async function reloadAllCountries() {
        const records = await loadCountries();  // ✅ returns CountryRecord[]
        const all = records.map((r: CountryRecord) => ({
          normalized: r.normalized,
          original: r.original,
        })).sort((a, b) => a.original.localeCompare(b.original));

        setCountryOptions(all);     // ✅ now correct shape: CountryOption[]
        setCountry(null);
        setValue("utm_country", undefined);
      }

      reloadAllCountries();
    }
  }, [watch("utm_sub_region")]);

  // -------------------------------------------------------------
  // ✅ 4. Handlers
  // -------------------------------------------------------------
  async function handleSubRegionChange(value: string | null) {
    console.log("🔥 handleSubRegionChange fired with:", value);
    setSubRegion(value);

    if (!value) {
      // ✅ Sub-region cleared → restore all countries
      const records = await loadCountries();
      const all = records.map((r: CountryRecord) => ({
        normalized: r.normalized,
        original: r.original,
      }));
      setCountryOptions(all);
      setCountry(null);
      setValue("utm_country", undefined);
      return;
    }
    // ✅ Sub-region selected → filtered list
    const originalList = await getCountriesForSubRegion(value);
    console.log("✅ Countries loaded:", originalList);


    // ✅ Load ALL CSV rows (normalized + original)
    const allRecords = await loadCountries(); // CountryRecord[]


    // ✅ Match by ORIGINAL name, because getCountriesForSubRegion returns ORIGINALS
    const filtered: CountryOption[] = allRecords
      .filter((r: CountryRecord) => originalList.includes(r.original))
      .map((r: CountryRecord) => ({
        normalized: r.normalized,
        original: r.original,
      })).sort((a, b) => a.original.localeCompare(b.original));


    setCountryOptions(filtered);  // ✅ correct shape


    // ✅ If current selected country isn't valid for new list, clear it
    if (!filtered.some((c) => c.normalized === country)) {
      setCountry(null);
      setValue("utm_country", undefined);
    }


  }

  function handleCountryChange(value: string | null) {
    setCountry(value);
    setValue("utm_country", value ?? undefined);
  }
  
  // -------------------------------------------------------------
  // ✅ 5. Diagnostics (safe to keep)
  // -------------------------------------------------------------
  useEffect(() => {
    console.log("🟡 LIVE VALUES FED TO ZOD:", methods.getValues());
    console.log("🟡 LIVE VALID:", methods.formState.isValid);
    console.log("🟡 LIVE ERRORS:", methods.formState.errors);
  }, [methods.formState.isValid, methods.formState.isDirty]);

  console.log("FORM ERRORS:", methods.formState.errors);
  console.log("formState.isValid =", methods.formState.isValid);
  console.log("💡 Medium selected:", medium);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = methods;

  // -------------------------------------------------------------
  // ✅ 6. Taxonomy JSON
  // -------------------------------------------------------------
  const {
    sources: SOURCES,
    ["effort-type"]: EFFORT,
    mediums: MEDIUMS,
    sub_region: SUBREGIONS,
    regions: REGIONS,
    languages: LANGUAGES,
  } = taxonomy as {
    sources: { label: string; value: string }[];
    mediums: { label: string; value: string }[];
    regions: { label: string; value: string }[];
    languages: { label: string; value: string }[];
    ["effort-type"]: { label: string; value: string }[];
    ["sub_region"]: { label: string; value: string }[];
  };

  // -------------------------------------------------------------
  // ✅ 7. Zod safeParse for final URL generation
  // -------------------------------------------------------------
  const parsed = schema.safeParse(methods.getValues());
  const utmUrl = parsed.success ? buildUtmUrl(parsed.data) : "";
  const isFormValid = parsed.success;

  const onCopy = async () => {
    if (!utmUrl) return;
    try {
      await navigator.clipboard.writeText(utmUrl);
      toast.success("UTM URL copied to clipboard");
    } catch {
      toast.error("Copy failed. Select and copy manually.");
    }
  };

  const onReset = () => {
    reset();
    toast("Form reset", { icon: "↺" });
  };

  useImperativeHandle(ref, () => ({
    reset: onReset,
  }));

  const onSubmit = () => {
    if (utmUrl) toast.success("Valid link prepared");
  };

  // -------------------------------------------------------------
  // ✅ 8. FORM JSX 
  // -------------------------------------------------------------
  // 
  // -------------------------------------------------------------

  return (
    <div className="utm-form px-2 sm:px-4">

      <Toaster position="top-right" />

      {/* 5) Provider wraps BOTH the form and the sidebar */}
      <FormProvider {...methods}>
        <div className="grid grid-cols-12 gap-6">
          {/* Left column: the FORM */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="col-span-12 lg:col-span-9 space-y-6"
          >
            {/* Card 1 — Website URL */}
            <section className="card">
              <header className="card-header">
                <span className="step-badge">1</span>
                <h3 className="card-title">Website URL</h3>
              </header>
              <div className="card-body">
                <div className="field">
                  <FormLabelWithHelp
                    htmlFor="baseUrl"
                    label="Base URL"
                    help="The page you’re tagging, e.g., https://example.com/page"
                    required
                  />

                  <input
                    id="baseUrl"
                    type="url"
                    placeholder="https://example.com/page"
                    {...register('baseUrl')}
                  />
                  {errors.baseUrl && (
                    <p className="error">{errors.baseUrl.message}</p>
                  )}
                </div>
              </div>
            </section>

            {/* Card 2 — Campaign Details */}
            <section className="card">
              <header className="card-header">
                <span className="step-badge">2</span>
                <h3 className="card-title">Campaign Details</h3>
              </header>
              <div className="card-body">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                  {/* Source */}
                  <div className="field">
                    <FormLabelWithHelp
                      htmlFor="source"
                      label="Source"
                      help="Traffic source (e.g., google, newsletter)"
                      required
                    />
                    <input
                      id="source"
                      type="text"
                      placeholder="spring_launch"
                      {...register("utm_source", {
                        required: "Value required",
                        pattern: {
                          value: /^[A-Za-z0-9_+-]+$/,
                          message: "Only letters, numbers, hyphens or underscores are allowed",
                        },

                      })}
                      onInput={(e) => {
                        // ✅ This sanitizes pasted or typed input
                        e.currentTarget.value = e.currentTarget.value.replace(/[^A-Za-z0-9_+-]/g, "");
                      }}
                    />

                    {errors.utm_source && (
                      <p className="error">{errors.utm_source.message}</p>
                    )}
                  </div>

                  {/* ✅ MEDIUM + INTENT SECTION */}
                  <div className="field flex flex-col gap-4">

                    {/* ✅ MEDIUM FIELD */}
                    <div className="flex flex-col gap-1">
                      <FormLabelWithHelp
                        htmlFor="utm_medium"
                        label="Medium"
                        help="Marketing medium (e.g., cpc, email, paid_social)"
                        required
                      />

                      <select
                        id="utm_medium"
                        {...register("utm_medium", { required: true })}
                        className="form-control border rounded p-2 bg-white dark:bg-zinc-900 dark:border-zinc-700"
                      >
                        <option value="">Select a medium…</option>

                        {MEDIUMS.map((m) => (
                          <option key={m.value} value={m.value}>
                            {m.label}
                          </option>
                        ))}
                      </select>

                      {errors.utm_medium && (
                        <p className="text-red-600 text-xs mt-1">{errors.utm_medium.message}</p>
                      )}
                    </div>

                    {/* ✅ INTENT — appears only when Medium is selected */}
                    {medium && (
                      <div className="flex flex-col gap-1">
                        <FormLabelWithHelp
                          htmlFor="intent"
                          label="Intent"
                          help="Select the marketing intent for this medium"
                          required
                        />

                        <select
                          id="intent"
                          {...register("utm_intent", { required: true })}
                          className="form-control border rounded p-2 bg-white dark:bg-zinc-900 dark:border-zinc-700"
                        >
                          <option value="">Select Intent</option>

                          {intentOptions?.map((intent) => (
                            <option key={intent} value={intent}>
                              {intent}
                            </option>
                          ))}
                        </select>

                        {errors.utm_intent && (
                          <p className="text-red-600 text-xs mt-1">
                            Intent is required once a Medium is selected.
                          </p>
                        )}
                      </div>
                    )}

                  </div>


                </div>
                {/* Campaign + Effort */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="field">


                    <FormLabelWithHelp
                      htmlFor="campaign"
                      label="Campaign Name"
                      help="Letters/numbers/-/_ only"
                      required
                    />


                    <input
                      id="utm_campaign"
                      type="text"
                      placeholder="spring_launch"
                      {...register("utm_campaign", {
                        required: "Campaign name is required",
                        pattern: {
                          value: /^[A-Za-z0-9_+-]+$/,
                          message: "Only letters, numbers, hyphens, plus signs or underscores are allowed",
                        },

                      })}
                      onInput={(e) => {
                        // ✅ This sanitizes pasted or typed input
                        e.currentTarget.value = e.currentTarget.value.replace(/[^A-Za-z0-9_+-]/g, "");
                      }}
                    />

                    {errors.utm_campaign && (
                      <p className="error">{errors.utm_campaign.message}</p>
                    )}
                  </div>

                  <div className="field">

                    <FormLabelWithHelp
                      htmlFor="effort"
                      label="Effort Type"
                      help="Required field"
                      required
                    />

                    <select id="effort" {...register('utm_effort_type',
                      {
                        setValueAs: v => (typeof v === "string" ? v.trim() : v)
                      }
                    )} className="form-control">
                      <option value="">Select effort type…</option>
                      {EFFORT.map((m) => (
                        <option key={m.value} value={m.value}>
                          {m.label}
                        </option>
                      ))}
                    </select>

                    {errors.utm_effort_type && (
                      <p className="error">{errors.utm_effort_type.message}</p>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Card 3 — Regional Details */}
            <section className="card">
              <header className="card-header">
                <span className="step-badge">3</span>
                <h3 className="card-title">Regional Details</h3>
              </header>

              <div className="card-body">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="field">

                    <FormLabelWithHelp
                      htmlFor="region"
                      label="Region"
                      help="High-level region selection"
                      required
                    />

                    <select id="region" {...register('utm_region')} className="form-control">
                      <option value="">Select a region…</option>
                      {REGIONS.map((r) => (
                        <option key={r.value} value={r.value}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                    {errors['utm_region' as keyof FormValues] && (
                      <p className="error">
                        {String(errors['utm_region' as keyof FormValues]?.message ?? '')}
                      </p>
                    )}
                  </div>

                  <div className="field">

                    <FormLabelWithHelp
                      htmlFor="language"
                      label="Language"
                      help="Content language"
                      required
                    />

                    <select id="language" {...register('utm_language')} className="form-control">
                      <option value="">Select a language…</option>
                      {LANGUAGES.map((l) => (
                        <option key={l.value} value={l.value}>
                          {l.label}
                        </option>
                      ))}
                    </select>
                    {errors['utm_language' as keyof FormValues] && (
                      <p className="error">
                        {String(errors['utm_language' as keyof FormValues]?.message ?? '')}
                      </p>
                    )}
                  </div>
                </div>

                {/* Subregion + Country */}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="field">

                    <FormLabelWithHelp
                      htmlFor="subregion"
                      label="Sub-region (optional)"
                      help="State/province/area"
                    />

                    <select
                      id="subregion"
                      className="form-control"
                      name="utm_sub_region"
                      value={subRegion ?? ""}
                      onChange={(e) => {
                        const val = e.target.value || null;
                        setValue("utm_sub_region", val ?? undefined);
                        handleSubRegionChange(val);
                      }}
                    >
                      <option value="">Select a sub region…</option>
                      {SUBREGIONS.map((l) => (
                        <option key={l.value} value={l.value}>
                          {l.label}
                        </option>
                      ))}
                    </select>
                    {errors['utm_sub_region' as keyof FormValues] && (
                      <p className="error">
                        {String(errors['utm_sub_region' as keyof FormValues]?.message ?? '')}
                      </p>
                    )}
                  </div>

                  <div className="field">

                    <FormLabelWithHelp
                      htmlFor="country"
                      label="Country (optional)"
                      help="Specific country code"
                    />

                    {/* ✅ COUNTRY */}
                    <select
                      id="utm_country"
                      className="form-control border rounded p-2 bg-white dark:bg-zinc-900 dark:border-zinc-700"
                      name="utm_country"
                      autoComplete="off"
                      value={country ?? ""}
                      onChange={(e) => {
                        const val = e.target.value || null;
                        handleCountryChange(val);
                      }}
                    >
                      <option value="">Select a country…</option>

                      {countryOptions.map((c) => (
                        <option key={c.normalized} value={c.normalized}>
                          {c.original}
                        </option>
                      ))}
                    </select>
                    {errors['utm_country' as keyof FormValues] && (
                      <p className="error">
                        {String(errors['utm_country' as keyof FormValues]?.message ?? '')}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Card 4 — Timeframe */}
            <section className="card">
              <header className="card-header">
                <span className="step-badge">4</span>
                <h3 className="card-title">Timeframe</h3>
              </header>

              <div className="card-body space-y-4">
                <div className="field">

                  <FormLabelWithHelp
                    htmlFor="launch_date"
                    label="Launch Date"
                    required
                  />

                  <input
                    id="launch_date"
                    type="date"
                    className="form-control"
                    onChange={(e) => {
                      const value = e.target.value; // "" or "YYYY-MM-DD"
                      if (!value) {
                        setValue('utm_launch_month', '');
                        setValue('utm_launch_year', '');
                        return;
                      }
                      const [year, month] = value.split('-');
                      if (year && month) {
                        setValue('utm_launch_month', month);
                        setValue('utm_launch_year', year);
                      }
                    }}
                  />
                  <p className="help-text">
                    Only the month and year will be used in the final UTM URL.
                  </p>
                </div>
              </div>
            </section>

            {/* Card 5 — Additional Trackers */}
            <section className="card">
              <header className="card-header">
                <span className="step-badge">5</span>
                <h3 className="card-title">Additional Trackers</h3>
              </header>
              {/* TERM */}
              <div className="card-body">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="field">

                    <FormLabelWithHelp
                      htmlFor="term"
                      label="Term (optional)"
                      help="Allowed: letters/numbers/-/_"
                    />

                    <input
                      id="term"
                      type="text"
                      placeholder="keyword_or_slug"
                      {...register("utm_term", {
                        setValueAs: v => v === "" ? undefined : v,

                        // ✅ instant validation inside RHF
                        pattern: {
                          value: /^[A-Za-z0-9_+-]+$/,
                          message: "Only letters, numbers, hyphens, and underscores allowed",
                        },

                        maxLength: {
                          value: 64,
                          message: "Must be 64 characters or fewer",
                        },
                      })}

                      // ✅ live sanitization (blocks spaces, punctuation, CSS, emojis, etc.)
                      onInput={(e) => {
                        e.currentTarget.value = e.currentTarget.value.replace(/[^A-Za-z0-9_+-]/g, "");
                      }}
                    />
                    {errors.utm_term && <p className="error">{errors.utm_term.message}</p>}
                  </div>
                  {/* CONTENT */}
                  <div className="field">

                    <FormLabelWithHelp
                      htmlFor="content"
                      label="Content (optional)"
                      help="Required for email; allowed: letters/numbers/-/_"
                    />

                    <input id="content" type="text" placeholder="variant_a" {...register('utm_content',
                      {
                        setValueAs: v => v === "" ? undefined : v,
                        pattern: {
                          value: /^[A-Za-z0-9_+-]+$/,
                          message: "Only letters, numbers, hyphens or underscores allowed",
                        },
                      })}
                      onInput={(e) => {
                        e.currentTarget.value =
                          e.currentTarget.value.replace(/[^A-Za-z0-9_+-]/g, "");
                      }} />
                    {errors.utm_content && <p className="error">{errors.utm_content.message}</p>}
                  </div>
                </div>
                {/* PROMOTIONAL */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="field">

                    <FormLabelWithHelp
                      htmlFor="promotional_code"
                      label="Promotional Code (optional)"
                      help="Promo code"
                    />

                    <input id="promotional_code" type="text" placeholder="variant_a" {...register('utm_promotional_code',
                      {
                        setValueAs: v => v === "" ? undefined : v,
                        pattern: {
                          value: /^[A-Za-z0-9_+-]+$/,
                          message: "Only letters, numbers, hyphens or underscores allowed",
                        },
                      })}
                      onInput={(e) => {
                        e.currentTarget.value =
                          e.currentTarget.value.replace(/[^A-Za-z0-9_+-]/g, "");
                      }} />
                    {errors.utm_promotional_code && <p className="error">{errors.utm_promotional_code.message}</p>}
                  </div>
                  {/* PRODUCT MAJOR */}
                  <div className="field">

                    <FormLabelWithHelp
                      htmlFor="major"
                      label="Product Major (optional)"
                      help="Product major"
                    />

                    <input id="major" type="text" placeholder="e.g., asdf" {...register('utm_major',
                      {

                        setValueAs: v => v === "" ? undefined : v,
                        pattern: {
                          value: /^[A-Za-z0-9_+-]+$/,
                          message: "Only letters, numbers, hyphens or underscores allowed",
                        },
                      })}
                      onInput={(e) => {
                        e.currentTarget.value =
                          e.currentTarget.value.replace(/[^A-Za-z0-9_+-]/g, "");
                      }} />
                    {errors.utm_major && <p className="error">{errors.utm_major.message}</p>}
                  </div>
                </div>
                {/* PRODUCT LINE */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="field">

                    <FormLabelWithHelp
                      htmlFor="product_line"
                      label="Product Line (optional)"
                      help="Product line"
                    />



                    <input id="product_line" type="text" placeholder="variant_a" {...register('utm_product_line', {

                      setValueAs: v => v === "" ? undefined : v,
                      pattern: {
                        value: /^[A-Za-z0-9_+-]+$/,
                        message: "Only letters, numbers, hyphens or underscores allowed",
                      },
                    })}

                      onInput={(e) => {
                        e.currentTarget.value =
                          e.currentTarget.value.replace(/[^A-Za-z0-9_+-]/g, "");
                      }}

                    />
                    {errors.utm_product_line && <p className="error">{errors.utm_product_line.message}</p>}
                  </div></div>
                {/* MCC */}
                <div className="field">

                  <FormLabelWithHelp
                    label="MCC"
                    htmlFor="mcc"
                    help="Select one or more MCC codes. For EU, choose 'not-set'."
                    required
                  />
                  <MCCField />
                </div>

              </div>
              <div className="card-body">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* ✅ Branch Code Type */}
                  <div className="field">

                    <FormLabelWithHelp
                      htmlFor="utm_branch_code"
                      label="Branch Code (optional)"
                      help="Select category or numeric branch code"
                    />

                    <BranchCodeField />

                  </div>

                  <div className="field">

                  </div>
                </div>
              </div>

            </section>
            {/* Actions */}

            <div className="actions">
              <button
                type="button"
                onClick={onCopy}
                disabled={!utmUrl}
              >
                Copy URL
              </button>
              <button
                type="button"
                disabled={!isOn24Ready}
                onClick={handleCopyOn24}
                className={`px-4 py-2 rounded text-white ${isOn24Ready ? "bg-blue-600 hover:bg-blue-700" : "bg-gray-300"
                  }`}
              >
                Copy ON24 Webinar Link
              </button>
              ``
              {methods.formState.isDirty && (
                <button type="button" onClick={onReset} className="secondary">
                  Reset
                </button>
              )}

              <button
                type="submit"
                disabled={!methods.formState.isValid}
                style={{ display: "none" }}
              >
                Submit
              </button>
            </div>

          </form>

          {/* Right column: PREVIEW + Generated card */}
          <aside className="col-span-12 lg:col-span-3">
            <div className="space-y-4 sticky top-6">
              <GeneratedUrlCard />
              <div className="preview space-y-2">
                <h2 className="text-sm font-medium text-slate-700">Preview</h2>
                <div
                  id="preview-box"
                  className="preview-box !text-slate-900 bg-white border border-slate-300"
                  aria-live="polite"
                >{!isFormValid && <p>Form incomplete</p>}
                  {utmUrl ? (
                    <code className="break-all">{utmUrl}</code>
                  ) : (
                    <em className="text-slate-500">Fill required fields to see the URL</em>
                  )}
                </div>
              </div>
            </div>
          </aside>
        </div> {/* CLOSE .grid */}
      </FormProvider >

    </div >




  );
});

export default UTMForm;
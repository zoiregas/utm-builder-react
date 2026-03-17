
// src/components/UTMForm/UTMForm.tsx
import { useState, useEffect, forwardRef, useImperativeHandle } from "react";
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast, { Toaster } from 'react-hot-toast';
import { schema, type FormValues } from '../../lib/schema';
import { buildUtmUrl } from '../../lib/url';
import taxonomy from '../../data/taxonomy.json';
import { MCC_VALUES } from '../../lib/enums/mcc';
import { GeneratedUrlCard } from './GeneratedUrlCard';
import { getBranchCodesAsync } from "../../lib/branchCodesAsync";


export type UTMFormHandle = { reset: () => void };

const UTMForm = forwardRef<UTMFormHandle>(function UTMForm(_props, ref) {
  const [branchCodes, setBranchCodes] = useState<{ label: string; value: string }[]>([]);

  useEffect(() => {
    getBranchCodesAsync().then(setBranchCodes);
  }, []);

  // 1) Build the full methods object, then destructure what you need
  const methods = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: 'onChange',

  reValidateMode: "onChange",   // ✅ THIS LINE FIXES YOUR BUG
shouldUseNativeValidation: false,
    criteriaMode: "all",      // <-- ✅ show all errors per field
    shouldFocusError: true,
    shouldUnregister: true,

    defaultValues: {
      baseUrl: 'https://example.com/landing',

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
      utm_mcc: undefined,
      utm_branch_code: undefined,


    },
  });

  // ✅ Force component re-render whenever any field changes
  const [_, forceRerender] = useState({});

  useEffect(() => {
    const subscription = methods.watch(() => {
      forceRerender({});
    });
    return () => subscription.unsubscribe();
  }, [methods]);


  // ✅ Diagnostic reactive logging – this WILL show live values
  useEffect(() => {
    console.log("🟡 LIVE VALUES FED TO ZOD:", methods.getValues());
    console.log("🟡 LIVE VALID:", methods.formState.isValid);
    console.log("🟡 LIVE ERRORS:", methods.formState.errors);
  }, [methods.formState.isValid, methods.formState.isDirty]);

  console.log("FORM ERRORS:", methods.formState.errors);

  console.log("formState.isValid =", methods.formState.isValid);
  console.log("formState.errors =", methods.formState.errors);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = methods;

  // 2) JSON options
  const {
    sources: SOURCES,
    ["effort-type"]: EFFORT,
    mediums: MEDIUMS,
    regions: REGIONS,
    languages: LANGUAGES,
  } = taxonomy as {
    sources: { label: string; value: string }[];
    mediums: { label: string; value: string }[];
    regions: { label: string; value: string }[];
    languages: { label: string; value: string }[];
    ["effort-type"]: { label: string; value: string }[];
  };

  // 3) Live form values
  
const watched = methods.watch([
  "baseUrl",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_effort_type",
  "utm_region",
  "utm_language",
  "utm_launch_month",
  "utm_launch_year",
]);


  // 4) Build preview URL only when schema passes

  
// ✅ ZOD-FIRST VALIDATION: Source of truth
const parsed = schema.safeParse(methods.getValues());

const utmUrl = parsed.success
  ? buildUtmUrl(parsed.data)
  : "";

const isFormValid = parsed.success;

  const onCopy = async () => {
    if (!utmUrl) return;
    try {
      await navigator.clipboard.writeText(utmUrl);
      toast.success('UTM URL copied to clipboard');
    } catch {
      toast.error('Copy failed. Select and copy manually.');
    }
  };

  const onReset = () => {
    reset();
    toast('Form reset', { icon: '↺' });
  };


  // Expose reset() to parent (App)
  useImperativeHandle(ref, () => ({
    reset: onReset,
  }));


  const onSubmit = () => {
    if (utmUrl) toast.success('Valid link prepared');
  };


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
                  <label htmlFor="baseUrl">
                    Base URL
                    <span
                      className="help"
                      title="The page you’re tagging, e.g., https://example.com/page"
                    >
                      {' '}ⓘ
                    </span>
                  </label>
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
                  <div className="field">
                    <label htmlFor="source">
                      Source{' '}
                      <span className="help" title="Traffic source (e.g., google, newsletter)">
                        {' '}ⓘ
                      </span>
                    </label>
                    <select id="source" {...register('utm_source')} className="form-control">
                      <option value="">Select source…</option>
                      {SOURCES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    {errors.utm_source && (
                      <p className="error">{errors.utm_source.message}</p>
                    )}
                  </div>

                  <div className="field">
                    <label htmlFor="medium">
                      Medium{' '}
                      <span className="help" title="Marketing medium (e.g., cpc, email, paid_social)">
                        {' '}ⓘ
                      </span>
                    </label>
                    <select id="medium" {...register('utm_medium')} className="form-control">
                      <option value="">Select a medium…</option>
                      {MEDIUMS.map((m) => (
                        <option key={m.value} value={m.value}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                    {errors.utm_medium && (
                      <p className="error">{errors.utm_medium.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="field">
                    <label htmlFor="campaign">
                      Campaign Name{' '}
                      <span className="help" title="Letters/numbers/-/_ only">
                        {' '}ⓘ
                      </span>
                    </label>
                    <input
                      id="campaign"
                      type="text"
                      placeholder="spring_launch"
                      {...register('utm_campaign')}
                    />
                    {errors.utm_campaign && (
                      <p className="error">{errors.utm_campaign.message}</p>
                    )}
                  </div>

                  <div className="field">
                    <label htmlFor="effort">
                      Effort Type{' '}
                      <span className="help" title="Required">
                        ⓘ
                      </span>
                    </label>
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
                    <label htmlFor="region">
                      Region <span className="help" title="High-level region selection">ⓘ</span>
                    </label>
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
                    <label htmlFor="language">
                      Language <span className="help" title="Content language">ⓘ</span>
                    </label>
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="field">
                    <label htmlFor="subregion">
                      Sub‑region (optional){' '}
                      <span className="help" title="State/province/area as needed">ⓘ</span>
                    </label>
                    <input
                      id="subregion"
                      type="text"
                      placeholder="e.g., North America / DACH / ANZ"
                      {...register('utm_sub_region',
                        {
                          setValueAs: v => v === "" ? undefined : v
                        }
                      )}
                    />
                    {errors['utm_sub_region' as keyof FormValues] && (
                      <p className="error">
                        {String(errors['utm_sub_region' as keyof FormValues]?.message ?? '')}
                      </p>
                    )}
                  </div>

                  <div className="field">
                    <label htmlFor="country">
                      Country (optional){' '}
                      <span className="help" title="Optional specific country">ⓘ</span>
                    </label>
                    <input
                      id="country"
                      type="text"
                      placeholder="e.g., US, DE, AU"
                      {...register('utm_country',
                        {
                          setValueAs: v => v === "" ? undefined : v
                        }
                      )}
                    />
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
                  <label htmlFor="launch_date">Launch Date</label>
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
                    <label htmlFor="term">
                      Term (optional)
                      <span className="help" title="Allowed: letters/numbers/-/_"> {' '}ⓘ</span>
                    </label>
                    <input {...register('utm_term',
                      {
                        setValueAs: v => v === "" ? undefined : v
                      }
                    )} />
                    {errors.utm_term && <p className="error">{errors.utm_term.message}</p>}
                  </div>
                  {/* CONTENT */}
                  <div className="field">
                    <label htmlFor="content">
                      Content (optional)
                      <span className="help" title="Required for Email; e.g., variation, placement, or creative code. Allowed: letters/numbers/-/_">
                        {' '}ⓘ
                      </span>
                    </label>
                    <input id="content" type="text" placeholder="variant_a" {...register('utm_content',
                      {
                        setValueAs: v => v === "" ? undefined : v
                      }
                    )} />
                    {errors.utm_content && <p className="error">{errors.utm_content.message}</p>}
                  </div>
                </div>
                {/* PROMOTIONAL */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="field">
                    <label htmlFor="promotional_code">
                      Promotional Code (optional) <span className="help" title="Promo code">ⓘ</span>
                    </label>
                    <input id="promotional_code" type="text" placeholder="variant_a" {...register('utm_promotional_code',
                      {
                        setValueAs: v => v === "" ? undefined : v
                      }
                    )} />
                    {errors.utm_promotional_code && <p className="error">{errors.utm_promotional_code.message}</p>}
                  </div>
                  {/* PRODUCT MAJOR */}
                  <div className="field">
                    <label htmlFor="major">
                      Product Major (optional) <span className="help" title="Product major">ⓘ</span>
                    </label>
                    <input id="major" type="text" placeholder="e.g., asdf" {...register('utm_major',
                      {
                        setValueAs: v => v === "" ? undefined : v
                      }
                    )} />
                    {errors.utm_major && <p className="error">{errors.utm_major.message}</p>}
                  </div>
                </div>
                {/* PRODUCT LINE */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="field">
                    <label htmlFor="product_line">
                      Product Line (optional) <span className="help" title="Product line">ⓘ</span>
                    </label>
                    <input id="product_line" type="text" placeholder="variant_a" {...register('utm_product_line',
                      {
                        setValueAs: v => v === "" ? undefined : v
                      }
                    )} />
                    {errors.utm_product_line && <p className="error">{errors.utm_product_line.message}</p>}
                  </div>
                  {/* MCC */}
                  <div className="field">
                    <label htmlFor="mcc">
                      MCC (optional) <span className="help" title="Custom code list">ⓘ</span>
                    </label>
                    <select id="mcc" {...register('utm_mcc',
                      {
                        setValueAs: v => v === "" ? undefined : v
                      }
                    )} className="form-control">
                      <option value="">Select MCC…</option>
                      {MCC_VALUES.map((code) => (
                        <option key={code} value={code}>
                          {code}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                {/* BRANCH CODE */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="field">
                    <label htmlFor="branch_code">
                      Branch Code (optional) <span className="help" title="Branch Code">ⓘ</span>
                    </label>

                    <select
                      id="branch_code"
                      {...methods.register("utm_branch_code",
                        {
                          setValueAs: v => v === "" ? undefined : v
                        }
                      )}
                      className="form-control"
                      defaultValue=""
                    >
                      <option value="">Select Branch Code</option>

                      {branchCodes.map((code) => (
                        <option key={code.value} value={code.value}>
                          {code.label}
                        </option>
                      ))}
                    </select>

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
      </FormProvider>

    </div>




  );

});

export default UTMForm;


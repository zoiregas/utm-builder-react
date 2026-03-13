// src/components/UTMForm/UTMForm.tsx
import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast, { Toaster } from 'react-hot-toast';
import { schema, type FormValues } from '../../lib/schema';
import { buildUtmUrl } from '../../lib/url';
import taxonomy from '../../data/taxonomy.json';
import { MCC_VALUES } from "../../lib/enums/mcc";


export default function UTMForm() {
    const {
        register,
        handleSubmit,
        watch,
        reset,
        setValue,
        formState: { errors, isValid, isDirty },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        mode: 'onChange',
        defaultValues: {
            baseUrl: 'https://example.com/landing',
            utm_source: '',
            utm_medium: '',
            utm_campaign: '',
            utm_region: '',
            utm_language: '',
            utm_sub_region: '',
            utm_country: '',
            utm_launch_month: "",
            utm_launch_year: "",
            utm_term: '',
            utm_content: '',
            utm_promotional_code: '',
            utm_major: '',
            utm_product_line: '',
            utm_effort_type: '',
            utm_mcc: '',
            utm_intent: '',
            utm_branch_code: '',

        },
    });


    const { sources: SOURCES, mediums: MEDIUMS, regions: REGIONS, languages: LANGUAGES } = taxonomy as {
        sources: { label: string; value: string }[];
        mediums: { label: string; value: string }[];
        regions: { label: string; value: string }[];
        languages: { label: string; value: string }[];
    };


    const values = watch();

    const utmUrl = React.useMemo(() => {
        // Build only when the form is valid
        try {
            schema.parse(values);
            return buildUtmUrl(values);
        } catch {
            return '';
        }
    }, [values]);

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

    const onSubmit = () => {
        if (utmUrl) toast.success('Valid link prepared');
    };

    return (
        <div className="utm-form">
            {/* Toasts */}
            <Toaster position="top-right" />

            {/* 12-col grid: form (9) + preview (3) on lg+ */}
            <div className="grid grid-cols-12 gap-6">
                {/* Left column: the FORM */}
                <form onSubmit={handleSubmit(onSubmit)} noValidate className="col-span-12 lg:col-span-9 space-y-6">
                    {/* Card 1 — Website URL */}

                    <section className="card">
                        <header className="card-header">
                            <span className="step-badge">1</span>
                            <h3 className="card-title">Website URL</h3>
                        </header>
                        <div className="card-body">
                            {/* Base URL */}
                            <div className="field">

                                <label htmlFor="baseUrl">
                                    Base URL
                                    <span className="help" title="The page you’re tagging, e.g., https://example.com/page"> ⓘ</span>
                                </label>
                                <input id="baseUrl" type="url" placeholder="https://example.com/page" {...register('baseUrl')} />
                                {errors.baseUrl && <p className="error">{errors.baseUrl.message}</p>}


                            </div></div>
                    </section>

                    {/* Card 2 — Campaign Details */}
                    <section className="card">
                        <header className="card-header">
                            <span className="step-badge">2</span>
                            <h3 className="card-title">Campaign Details</h3>
                        </header>
                        <div className="card-body">
                            {/* UTM source  medium side-by-side on md */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="field">
                                    <label htmlFor="source">
                                        Source <span className="help" title="Traffic source (e.g., google, newsletter)"> ⓘ</span>
                                    </label>
                                    <select id="source" {...register('utm_source')} className="form-control">
                                        <option value="">Select source…</option>
                                        {SOURCES.map((s) => (
                                            <option key={s.value} value={s.value}>{s.label}</option>
                                        ))}
                                    </select>
                                    {errors.utm_source && <p className="error">{errors.utm_source.message}</p>}
                                </div>
                                <div className="field">
                                    <label htmlFor="medium">
                                        Medium <span className="help" title="Marketing medium (e.g., cpc, email, paid_social)"> ⓘ</span>
                                    </label>
                                    <select id="medium" {...register('utm_medium')} className="form-control">
                                        <option value="">Select a medium…</option>
                                        {MEDIUMS.map((m) => (
                                            <option key={m.value} value={m.value}>{m.label}</option>
                                        ))}
                                    </select>
                                    {errors.utm_medium && <p className="error">{errors.utm_medium.message}</p>}
                                </div>
                            </div>

                            {/* Campaign name */}
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="field">
                                <label htmlFor="campaign">
                                    Campaign Name <span className="help" title="Letters/numbers/-/_ only"> ⓘ</span>
                                </label>
                                <input id="campaign" type="text" placeholder="spring_launch" {...register('utm_campaign')} />
                                {errors.utm_campaign && <p className="error">{errors.utm_campaign.message}</p>}
                            </div>

                            {/* Effort Type  */}
                           
                            
                                <div className="field">
                                    <label htmlFor="effort">Effort Type <span className="help" title="Required for Email">ⓘ</span></label>
                                    <input id="effort" type="text" placeholder="variant_a" {...register('utm_effort_type')} />
                                    {errors.utm_effort_type && <p className="error">{errors.utm_effort_type.message}</p>}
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
                        {/* Region */}
                        <div className="card-body">

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Region */}
                                <div className="field">
                                    <label htmlFor="region">
                                        Region <span className="help" title="High-level region selection">ⓘ</span>
                                    </label>
                                    <select id="region" {...register('utm_region')} className="form-control">
                                        <option value="">Select a region…</option>
                                        {REGIONS.map((r) => (
                                            <option key={r.value} value={r.value}>{r.label}</option>
                                        ))}
                                    </select>
                                    {errors['utm_region' as keyof FormValues] && <p className="error">{String(errors['utm_region' as keyof FormValues]?.message ?? '')}</p>}
                                </div>
                                {/* Language */}
                                <div className="field">
                                    <label htmlFor="language">
                                        Language <span className="help" title="Content language">ⓘ</span>
                                    </label>
                                    <select id="language" {...register('utm_language')} className="form-control">
                                        <option value="">Select a language…</option>
                                        {LANGUAGES.map((l) => (
                                            <option key={l.value} value={l.value}>{l.label}</option>
                                        ))}
                                    </select>
                                    {errors['utm_language' as keyof FormValues] && <p className="error">{String(errors['utm_language' as keyof FormValues]?.message ?? '')}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Subregion (optional) */}
                                <div className="field">
                                    <label htmlFor="subregion">
                                        Sub‑region (optional) <span className="help" title="State/province/area as needed">ⓘ</span>
                                    </label>
                                    <input id="subregion" type="text" placeholder="e.g., North America / DACH / ANZ" {...register('utm_sub_region')} />
                                    {errors['utm_sub_region' as keyof FormValues] && <p className="error">{String(errors['utm_sub_region' as keyof FormValues]?.message ?? '')}</p>}
                                </div>
                                {/* Country (optional) */}
                                <div className="field">
                                    <label htmlFor="country">
                                        Country (optional) <span className="help" title="Optional specific country">ⓘ</span>
                                    </label>
                                    <input id="country" type="text" placeholder="e.g., US, DE, AU" {...register('utm_country')} />
                                    {errors['utm_country' as keyof FormValues] && <p className="error">{String(errors['utm_country' as keyof FormValues]?.message ?? '')}</p>}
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
                        {/* Datepicker */}

                        <div className="card-body space-y-4">
                            <div className="field">
                                <label htmlFor="launch_date">Launch Date</label>
                                <input
                                    id="launch_date"
                                    type="date"
                                    className="form-control"
                                    onChange={(e) => {

                                        const value = e.target.value; // "YYYY-MM-DD" or "" if cleared
                                        if (!value) {
                                            setValue("utm_launch_month", "");
                                            setValue("utm_launch_year", "");
                                            return;
                                        }
                                        const [year, month] = value.split("-");
                                        if (year && month) {
                                            setValue("utm_launch_month", month);
                                            setValue("utm_launch_year", year);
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

                        <div className="card-body">

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Term (optional)*/}
                                <div className="field">
                                    <label htmlFor="term">
                                        Term (optional)<span
                                            className="help"
                                            title="Allowed: letters/numbers/-/_"
                                        >
                                            {' '}ⓘ
                                        </span>
                                    </label>
                                    <input id="term" type="text" placeholder="variant_a" {...register('utm_term')} />
                                    {errors.utm_term && <p className="error">{errors.utm_term.message}</p>}
                                </div>
                                {/* Content (optional)*/}
                                <div className="field">
                                    <label htmlFor="content">
                                        Content (optional)<span
                                            className="help"
                                            title="Required for Email; e.g., variation, placement, or creative code. Allowed: letters/numbers/-/_"
                                        >
                                            {' '}ⓘ
                                        </span>
                                    </label>
                                    <input id="content" type="text" placeholder="variant_a" {...register('utm_content')} />
                                    {errors.utm_content && <p className="error">{errors.utm_content.message}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Promotional Code (optional) */}
                                <div className="field">
                                    <label htmlFor="promotional_code">
                                        Promotional Code (optional) <span className="help" title="aasdf">ⓘ</span>
                                    </label>
                                    <input id="promotional_code" type="text" placeholder="variant_a" {...register('utm_promotional_code')} />
                                    {errors.utm_promotional_code && <p className="error">{errors.utm_promotional_code.message}</p>}
                                </div>
                                {/* Product Major (optional) */}
                                <div className="field">
                                    <label htmlFor="major">
                                        Product Major (optional) <span className="help" title="Optional specific country">ⓘ</span>
                                    </label>
                                    <input id="major" type="text" placeholder="e.g., asdf" {...register('utm_major')} />
                                    {errors.utm_major && <p className="error">{errors.utm_major.message}</p>}
                                </div>
                            </div>


                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Product Line (optional) */}
                                <div className="field">
                                    <label htmlFor="product_line">
                                        Product Line (optional) <span className="help" title="aasdf">ⓘ</span>
                                    </label>
                                    <input id="product_line" type="text" placeholder="variant_a" {...register('utm_product_line')} />
                                    {errors.utm_product_line && <p className="error">{errors.utm_product_line.message}</p>}
                                </div>
                                {/* MCC (optional) */}
                                <div className="field">
                                    <label htmlFor="mcc">
                                        MCC (optional) <span className="help" title="asdfasdf">ⓘ</span>
                                    </label>
                                  
<select id="mcc" {...register("utm_mcc")} className="form-control">
  <option value="">Select MCC…</option>
  {MCC_VALUES.map(code => (
    <option key={code} value={code}>{code}</option>
  ))}
</select>

                                </div>
                            </div>

                        </div></section>

                                        

                    {/* Actions */}
                    <div className="actions">
                        <button type="button" onClick={onCopy} disabled={!utmUrl || !isValid}>
                            Copy URL
                        </button>
                        {isDirty && (
                            <button type="button" onClick={onReset} className="secondary">
                                Reset
                            </button>
                        )}
                        {/* Submit is optional; Copy is your primary action */}
                        <button type="submit" disabled={!isValid} style={{ display: 'none' }}>
                            Submit
                        </button>
                    </div>
                </form>

                {/* Right column: PREVIEW (3) */}
                <aside className="col-span-12 lg:col-span-3">
                    <div className="preview sticky top-6 space-y-2">
                        <h2 className="text-sm font-medium text-slate-700">Preview</h2>
                        <div
                            id="preview-box"
                            className="col-span-12 lg:col-span-3"
                            aria-live="polite"
                        >
                            {utmUrl ? (
                                <code className="break-all">{utmUrl}</code>
                            ) : (
                                <em className="text-slate-500">Fill required fields to see the URL</em>
                            )}
                        </div>
                    </div>
                </aside>
            </div>
            <br /><br /><br /><br /><br />
        </div>

    );
}
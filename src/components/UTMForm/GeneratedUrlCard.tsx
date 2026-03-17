// src/components/UTMForm/GeneratedUrlCard.tsx
import * as React from 'react';
import { useFormContext } from 'react-hook-form';
import type { FormValues } from '../../lib/schema';

type ParamRowProps = {
    label: string;
    done?: boolean;
};

function ParamRow({ label, done }: ParamRowProps) {
    return (
        <div
            className="inline-flex items-center gap-2 text-slate-100/90 text-sm"
            role="radio"
            aria-checked={!!done}
            aria-disabled="true" /* placeholder for now */
        >
            <span className={`param-dot ${done ? 'param-dot--done' : ''}`}>
                {/* checkmark is hidden by text-transparent until .param-dot--done applies */}
                <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden>
                    <path
                        d="M4 8.5l2.2 2.2L12 5.1"
                        stroke="currentColor"
                        strokeWidth="2"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </span>
            <span>{label}</span>
        </div>
    );
}

export function GeneratedUrlCard() {
    // Read live form values from RHF context
    const { watch } = useFormContext<FormValues>();
    const v = watch();

    const has = (s?: string) => typeof s === 'string' && s.trim().length > 0;

    const done = React.useMemo(
        () => ({
            source: has(v.utm_source),
            medium: has(v.utm_medium),
            effort: has(v.utm_effort_type),
            campaign: has(v.utm_campaign),
            region: has(v.utm_region),
            language: has(v.utm_language),
            month: has(v.utm_launch_month),
            year: has(v.utm_launch_year),
            
        }),
        [v]
    );

    return (
        <section className="card p-0 overflow-hidden rounded-xl shadow-sm">
            {/* Header strip */}
            <header className="surface-top px-4 py-3 flex items-center gap-2">
                <span className="header-icon" aria-hidden>
                    ✺
                </span>
                <h3 className="header-title">Generated URL</h3>
            </header>

            {/* Upper body */}
            <div className="surface-mid px-6 pt-6 pb-4 text-center">
                <div className="link-circle" aria-hidden>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
                        <path
                            d="M10 14a5 5 0 0 0 7.07 0l2.12-2.12a5 5 0 1 0-7.07-7.07L10.7 6.24"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                        />
                        <path
                            d="M14 10a5 5 0 0 0-7.07 0L4.81 12.1a5 5 0 1 0 7.07 7.07l1.41-1.41"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                        />
                    </svg>
                </div>

                <p className="text-slate-50/95 text-sm pb-4">
                    Enter a website URL to start building.
                </p>
            </div>

            {/* Divider */}
            <div className="section-divider" />

            {/* Bottom: parameter status grid */}
            <div className="surface-bottom px-5 py-4">
                <div className="params-label mb-3">Parameters</div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 sm:gap-y-3 gap-x-8">
                    <ParamRow label="Source" done={done.source} />
                    <ParamRow label="Region" done={done.region} />
                    <ParamRow label="Medium" done={done.medium} />
                    <ParamRow label="Language" done={done.language} />
                    <ParamRow label="Campaign" done={done.campaign} />
                    <ParamRow label="Month" done={done.month} />
                    <ParamRow label="Year" done={done.year} />
                    <ParamRow label="Effort" done={done.effort} />
                </div>
            </div>
        </section>
    );
}
// src/App.tsx

import UTMForm from './components/UTMForm/UTMForm';
import type { UTMFormHandle } from './components/UTMForm/UTMForm';

import './styles/app.css';
import { useRef } from 'react';
import DiagnosticTester from "@/components/DiagnosticTester";

const now = new Date();

const monthName = now.toLocaleString('en-US', { month: 'long' });
const day = now.getDate();
const year = now.getFullYear();

const versionString = `Version 2.2 • Last Updated: ${monthName} ${day}, ${year}`;

export default function App() {
  const formRef = useRef<UTMFormHandle | null>(null);
  return (

    <div className="min-h-screen flex flex-col bg-slate-50">

      {/* HEADER */}
      <header className="w-full bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src="https://dhwaterquality-prd-cdn.azureedge.net/media/60472fc7-ffc1-443d-9643-b7661e1e6a83/zLPdtw/Hach/HACH-LOGO-Blue.svg"
              alt="Hach logo"
              className="h-7 w-auto"
            />

          </div>

          
<button type="button" onClick={() => formRef.current?.reset()}
           className="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white"
            aria-label="Reset all fields">

            Reset All Fields
          </button>
        </div>
      </header>

      {/* Recommended for clarity. Move header/footer/container out of UTMForm and let App own the layout. */}

      {/* MAIN CONTENT (centered card) */}

      <main className="px-4 py-12 flex justify-center">

        <div className="w-full max-w-6xl mx-auto xl:mx-auto">

          <h1 className="mb-6 text-2xl font-semibold text-slate-800">UTM Generator</h1>
          <DiagnosticTester />
          <p>Easily create tracked URLs for your custom campaigns to monitor website traffic. 
            This tool simplifies adding UTM parameters, just fill out the form. It generates a 
            trackable link for use in emails and social media, helping you identify your traffic sources. Enjoy tracking!</p><br />
          <UTMForm ref={formRef} />
  
        </div>
      </main>

      {/* FOOTER */}
      <footer className="w-full bg-zinc-200 border-t border-slate-200 text-slate-600">
        <div className="mx-auto max-w-7xl px-4 py-6 text-xs leading-relaxed">
          <p className="font-medium">Standard Work</p>
          <p>
            Material sourced from Alignment on Digital Execution Standards and Advertising Taxonomy
            Standard Work folder. See definition and related docs for the UTM Builder.
          </p>
          <p className="mt-2">&copy; {new Date().getFullYear()} Hach. All rights reserved.</p>
          


        </div>
        <div className="w-full bg-zinc-950 text-zinc-200 border-t border-zinc-900 py-1 text-[11px]">
  <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-5 text-center">
<div className="py-1">
     
    </div>
    <div className="py-1">
      Veralto Water Quality
    </div>

    <div className="py-1">
      {versionString}
    </div>

    <div className="py-1">
      ©2026 Hach. All rights reserved.
    </div>
<div className="py-1">
     
    </div>
  </div>
</div>
      </footer>

    </div>

  );
}

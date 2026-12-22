import React from 'react';
import { ExternalLink, ShieldAlert, Info } from 'lucide-react';
import { BRAND } from '@/config/brand';
import { Logo } from '@/components/ui/Logo';
import { PageHeader } from '@/components/ui/PageHeader';

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader title="Help & About Software" description="Official product identity, architecture details, and demonstration disclaimers." />

      <div className="rounded-lg border bg-card p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 border-b pb-5 mb-5">
          <Logo className="h-16 w-16 rounded-lg border bg-white p-1.5" />
          <div>
            <h2 className="font-heading text-xl font-bold">{BRAND.fullName}</h2>
            <p className="text-sm text-primary font-medium">{BRAND.tagline}</p>
            <p className="mt-1 text-xs text-muted-foreground">Version {BRAND.version} · Frontend-only Enterprise Demonstration</p>
          </div>
        </div>

        <div className="space-y-4 text-sm">
          <div className="flex items-start gap-2.5 rounded-md border bg-secondary/30 p-3.5 text-xs">
            <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <div>
              <strong>Powered by </strong>
              <a
                href={BRAND.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
              >
                {BRAND.developer}
                <ExternalLink className="h-3 w-3" />
              </a>
              <p className="mt-1 text-muted-foreground">{BRAND.companyTagline}</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-md border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold">Demonstration Privacy & Industrial Safety Notice</div>
              <p className="mt-1">{BRAND.demoNotice}</p>
              <p className="mt-1">{BRAND.safetyNotice}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs pt-2">
            <div className="rounded border p-3"><div className="text-muted-foreground">Default Currency</div><div className="font-semibold mt-0.5">INR – Indian Rupee (₹)</div></div>
            <div className="rounded border p-3"><div className="text-muted-foreground">Time Zone</div><div className="font-semibold mt-0.5">{BRAND.timezone}</div></div>
            <div className="rounded border p-3"><div className="text-muted-foreground">Storage Engine</div><div className="font-semibold mt-0.5">IndexedDB via Dexie.js</div></div>
            <div className="rounded border p-3"><div className="text-muted-foreground">Keyboard Shortcut</div><div className="font-semibold mt-0.5 font-mono">Ctrl + K / Cmd + K</div></div>
          </div>
        </div>
      </div>
    </div>
  );
};

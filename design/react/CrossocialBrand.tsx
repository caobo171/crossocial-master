// Reference implementation of the Crossocial sidebar brand block: the lockup
// (mark + "Crossocial" + product name) and the product switcher it opens.
//
// Copy this file into an app (see design/README.md, "Applying to an app").
// It depends on React only. Styling is Tailwind with arbitrary values that
// read the foundation CSS variables, so it renders the same whatever an app's
// own Tailwind theme calls things. The marks are expected at /brand/crossocial-mark.svg (this app) and /brand/apps/<id>.svg (each product).
//
// Keep every copy identical apart from the import of PRODUCTS and the mark
// path: the point is that the five products look like one family.

'use client';

import { useEffect, useRef, useState } from 'react';

export type ProductId = 'social' | 'seo' | 'email' | 'newsletter' | 'insights' | 'care';

export const PRODUCTS: Array<{ id: ProductId; label: string; description: string; url: string; addon: boolean }> = [
  { id: 'social', label: 'Social', description: 'Schedule and publish posts', url: 'https://app.crossocial.com', addon: false },
  { id: 'seo', label: 'SEO', description: 'Keywords, rankings, AI visibility', url: 'https://seo.crossocial.com', addon: false },
  { id: 'email', label: 'Email', description: 'Transactional email and campaigns', url: 'https://email.crossocial.com', addon: false },
  { id: 'newsletter', label: 'Newsletter', description: 'Newsletters, pay per email sent', url: 'https://newsletter.crossocial.com', addon: false },
  { id: 'insights', label: 'Insights', description: 'Feedback, roadmap, changelog and help', url: 'https://insights.crossocial.com', addon: false },
  { id: 'care', label: 'Care', description: 'Customer conversations in one inbox', url: 'https://chat.crossocial.com', addon: true },
];

// The ?v= query makes browsers fetch the files again when the icons change: bump it with them.
const MARK = '/brand/crossocial-mark.svg?v=2';
// Each product's own icon, for its row in the switcher.
const productMark = (id: string) => `/brand/apps/${id}.svg?v=2`;

/** Mark (30px) + "Crossocial" (16px, 800) + product name (11.5px, muted). */
export function CrossocialLockup({ product, compact = false }: { product: ProductId; compact?: boolean }) {
  const current = PRODUCTS.find((p) => p.id === product)!;
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element -- static asset, no optimisation needed */}
      <img src={MARK} alt="" width={30} height={30} className="size-[30px] flex-none" />
      {!compact && (
        <span className="flex min-w-0 flex-col">
          <span className="text-[16px] leading-[18px] font-extrabold tracking-[-0.02em] text-[var(--ink-900)]">Crossocial</span>
          <span className="truncate text-[11.5px] leading-[14px] font-medium tracking-[-0.01em] text-[var(--ink-500)]">
            {current.label}
          </span>
        </span>
      )}
    </span>
  );
}

/**
 * The sidebar's top block. Wrap it in the sidebar's first row with
 * `px-[18px] pt-[18px] pb-3.5` padding (the shell spec), or pass className.
 */
export function CrossocialBrand({ product, compact = false, className = '' }: { product: ProductId; compact?: boolean; className?: string }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !(e.target instanceof Node && box.current?.contains(e.target))) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  return (
    <div ref={box} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Switch Crossocial product"
        className="-m-1.5 flex w-[calc(100%+12px)] items-center gap-2 rounded-[10px] border-0 bg-transparent p-1.5 text-left hover:bg-[var(--ink-50)]"
      >
        <CrossocialLockup product={product} compact={compact} />
        {!compact && (
          <svg viewBox="0 0 16 16" aria-hidden className="ml-auto size-3.5 flex-none text-[var(--ink-400)]">
            <path d="M5 6l3-3 3 3M5 10l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute top-[calc(100%+8px)] left-0 z-50 w-[264px] rounded-[12px] border border-[var(--ink-100)] bg-[var(--paper)] p-1.5 shadow-[var(--shadow-menu)]"
        >
          <div className="px-2 pt-1 pb-1.5 text-[10.5px] font-extrabold tracking-[0.14em] text-[var(--ink-400)] uppercase">Crossocial suite</div>
          {PRODUCTS.map((p) => {
            const active = p.id === product;
            return (
              <a
                key={p.id}
                role="menuitem"
                href={active ? undefined : p.url}
                aria-current={active ? 'true' : undefined}
                onClick={active ? () => setOpen(false) : undefined}
                className={`flex items-center gap-2.5 rounded-[8px] px-2 py-2 no-underline ${active ? 'bg-[var(--primary-50)]' : 'hover:bg-[var(--ink-50)]'}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- static asset */}
                <img src={productMark(p.id)} alt="" width={22} height={22} className="size-[22px] flex-none" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={`flex items-center gap-1.5 text-[13px] leading-[17px] font-semibold ${active ? 'text-[var(--primary-700)]' : 'text-[var(--ink-900)]'}`}>
                    {p.label}
                    {p.addon && (
                      <span className="rounded-[6px] bg-[var(--ink-100)] px-1.5 py-px text-[10px] leading-[14px] font-semibold text-[var(--ink-500)]">Add-on</span>
                    )}
                  </span>
                  <span className="truncate text-[11.5px] leading-[15px] text-[var(--ink-500)]">{p.description}</span>
                </span>
                {active && (
                  <svg viewBox="0 0 16 16" aria-hidden className="size-4 flex-none text-[var(--primary-600)]">
                    <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}

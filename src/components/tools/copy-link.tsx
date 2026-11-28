'use client';
import { useState } from 'react';
import { Check, Link2 } from 'lucide-react';

export function CopyLinkButton({ label, copiedLabel }: { label: string; copiedLabel: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-card px-3 text-sm hover:bg-muted"
      onClick={async () => {
        try {
          if (navigator.share) await navigator.share({ url: location.href });
          else await navigator.clipboard.writeText(location.href);
          setOk(true);
          setTimeout(() => setOk(false), 2000);
        } catch {}
      }}
    >
      {ok ? <Check className="size-4" /> : <Link2 className="size-4" />} {ok ? copiedLabel : label}
    </button>
  );
}

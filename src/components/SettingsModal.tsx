"use client";

import { useEffect, useState } from "react";
import type { ClientSettings } from "@/lib/storage";
import { getClientSettings, setClientSettings } from "@/lib/storage";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const [settings, setSettings] = useState<ClientSettings>({});

  useEffect(() => {
    if (open) setSettings(getClientSettings());
  }, [open]);

  if (!open) return null;

  const save = () => {
    setClientSettings(settings);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white pf-border max-w-lg w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b-2 border-black p-4 flex justify-between items-center">
          <h2 className="font-bold uppercase tracking-widest text-sm">Settings</h2>
          <button type="button" onClick={onClose} className="pf-btn text-xs py-1 px-2">
            ✕
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm">
          <p className="text-xs text-[#666]">
            Server-side keys go in <code className="bg-[#eee] px-1">.env</code> (see README).
            Client fields below are stored in your browser only.
          </p>

          <label className="block">
            <span className="text-xs uppercase tracking-wider block mb-1">
              Contact email (OpenAlex polite pool)
            </span>
            <input
              type="email"
              className="w-full border-2 border-black p-2 font-mono text-sm"
              value={settings.contactEmail ?? ""}
              onChange={(e) =>
                setSettings((s) => ({ ...s, contactEmail: e.target.value }))
              }
              placeholder="you@university.edu"
            />
          </label>

          <label className="block">
            <span className="text-xs uppercase tracking-wider block mb-1">
              NCBI API key (optional)
            </span>
            <input
              type="password"
              className="w-full border-2 border-black p-2 font-mono text-sm"
              value={settings.ncbiApiKey ?? ""}
              onChange={(e) =>
                setSettings((s) => ({ ...s, ncbiApiKey: e.target.value }))
              }
            />
          </label>

          <label className="block">
            <span className="text-xs uppercase tracking-wider block mb-1">
              Semantic Scholar API key (optional)
            </span>
            <input
              type="password"
              className="w-full border-2 border-black p-2 font-mono text-sm"
              value={settings.semanticScholarApiKey ?? ""}
              onChange={(e) =>
                setSettings((s) => ({ ...s, semanticScholarApiKey: e.target.value }))
              }
            />
          </label>

          <div className="pt-2 border-t border-[#ccc] text-xs text-[#666]">
            <p className="font-bold text-black uppercase mb-1">Coming soon (paid APIs)</p>
            Scopus, Web of Science, Google Scholar (SerpApi), BASE — add keys in .env when enabled.
          </div>
        </div>

        <div className="border-t-2 border-black p-4 flex gap-2">
          <button type="button" className="pf-btn text-xs" onClick={save}>
            Save
          </button>
          <button type="button" className="pf-btn text-xs" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

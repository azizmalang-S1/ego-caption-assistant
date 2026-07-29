"use client";

import { useState } from "react";
import { rules } from "@/data/rules";
import { BookOpen, Check } from "@/utils/icons";

export default function RuleLibrary() {
  const [search, setSearch] = useState("");

  const filteredRules = rules.filter((item) =>
    item.verb.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="rounded-xl p-4 sm:p-5">
      <h2 className="flex items-center gap-2 text-base font-semibold text-white">
        <BookOpen className="h-4 w-4 text-[color:var(--color-primary-light)]" />{" "}
        EGO Rule Library
      </h2>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search verb..."
        className="glass-input mt-4 w-full"
      />

      <div className="mt-4 max-h-[420px] space-y-4 overflow-y-auto pr-1">
        {filteredRules.map((item) => (
          <div key={item.verb} className="glass-panel rounded-xl p-5">
            <h3 className="text-lg font-bold text-[color:var(--color-accent)]">
              {item.verb}
            </h3>

            <p className="mt-1 text-sm text-[color:var(--color-muted)]">
              Category: {item.category}
            </p>

            <div className="mt-4 space-y-2">
              {item.rules.map((rule) => (
                <div
                  key={rule}
                  className="flex items-start gap-2 text-[color:var(--color-foreground)]"
                >
                  <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-[color:var(--color-success)]" />{" "}
                  {rule}
                </div>
              ))}
            </div>

            <div className="glass-panel-inset mt-4 rounded-xl p-3">
              <p className="text-sm text-[color:var(--color-muted)]">Example:</p>
              <p className="mt-1 font-data text-sm text-white">{item.example}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

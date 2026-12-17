"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Box } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useStockStore } from "@/providers/StockStoreProvider";

export function TopProductsCard() {
  const { locale, t } = useAppPreferences();
  const { articles, ledger } = useStockStore();

  const topItems = useMemo(() => {
    const counts = new Map<string, number>();
    const seenIds = new Set<string>();

    for (const m of ledger) {
      if (seenIds.has(m.id)) continue;
      seenIds.add(m.id);
      counts.set(m.articleReference, (counts.get(m.articleReference) ?? 0) + 1);
    }

    for (const art of articles) {
      for (const m of art.mouvements) {
        if (seenIds.has(m.id)) continue;
        seenIds.add(m.id);
        counts.set(art.reference, (counts.get(art.reference) ?? 0) + 1);
      }
    }

    const ranked = articles
      .map((art) => ({
        reference: art.reference,
        name: art.designation,
        movements: counts.get(art.reference) ?? 0,
      }))
      .sort((a, b) => b.movements - a.movements)
      .slice(0, 5);

    const maxMov = Math.max(1, ranked[0]?.movements ?? 1);

    return ranked.map((item, idx) => ({
      rank: idx + 1,
      ...item,
      percentage: Math.round((item.movements / maxMov) * 100),
    }));
  }, [articles, ledger]);

  return (
    <section className="azee-card overflow-hidden p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Box className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-[14.5px] font-semibold text-foreground">
            {t.widgets.topProductsTitle}
          </h2>
        </div>

        <Link
          href="/stocks/articles"
          className="text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
        >
          {t.common.viewAll}
        </Link>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border text-[11px] font-medium text-muted-foreground">
              <th className="pb-2.5 pr-2 w-6">#</th>
              <th className="pb-2.5 px-2">{t.widgets.topProductColItem}</th>
              <th className="pb-2.5 px-2 hidden sm:table-cell">
                {t.widgets.topProductColRef}
              </th>
              <th className="pb-2.5 pl-2 text-right">
                {t.widgets.topProductColMovements}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle text-[12.5px]">
            {topItems.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="py-6 text-center text-xs text-muted-foreground"
                >
                  {locale === "en"
                    ? "No items recorded yet."
                    : "Aucun article enregistré."}
                </td>
              </tr>
            ) : (
              topItems.map((item) => (
                <tr
                  key={item.reference}
                  className="group transition-colors hover:bg-hover-overlay"
                >
                  <td className="py-2.5 pr-2 text-muted-foreground tabular-nums">
                    {item.rank}
                  </td>
                  <td className="py-2.5 px-2 font-medium text-foreground">
                    {item.name}
                  </td>
                  <td className="py-2.5 px-2 hidden sm:table-cell font-mono text-[11.5px] text-muted-foreground">
                    {item.reference}
                  </td>
                  <td className="py-2.5 pl-2">
                    <div className="flex items-center justify-end gap-3">
                      <span className="font-semibold tabular-nums text-foreground">
                        {formatNumber(item.movements, locale)}
                      </span>
                      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-border">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

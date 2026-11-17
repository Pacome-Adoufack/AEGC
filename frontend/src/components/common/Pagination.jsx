import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "../../styles/Pagination.css";

// Découpe une liste en pages. `resetKey` ramène à la page 1 quand les filtres changent.
export function usePagination(items, pageSize, resetKey = "") {
    const [page, setPage] = useState(1);
    const topRef = useRef(null);
    const pageCount = Math.max(1, Math.ceil(items.length / pageSize));

    useEffect(() => { setPage(1); }, [resetKey]);
    // Une suppression peut vider la dernière page.
    useEffect(() => { if (page > pageCount) setPage(pageCount); }, [page, pageCount]);

    const goTo = useCallback((p) => {
        setPage(p);
        // Revient en haut de la liste : on change de page pour lire, pas pour rester en bas.
        topRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    }, []);

    const pageItems = useMemo(
        () => items.slice((page - 1) * pageSize, page * pageSize),
        [items, page, pageSize],
    );

    return {
        page, pageCount, pageItems, topRef, goTo,
        total: items.length,
        offset: (page - 1) * pageSize,
        from: items.length === 0 ? 0 : (page - 1) * pageSize + 1,
        to: Math.min(page * pageSize, items.length),
    };
}

// 1 … 4 5 6 … 12 : toujours la première, la dernière et les voisines de la page courante.
const visiblePages = (page, pageCount) => {
    const keep = new Set([1, pageCount, page - 1, page, page + 1]);
    const list = [...keep].filter((p) => p >= 1 && p <= pageCount).sort((a, b) => a - b);
    const out = [];
    list.forEach((p, i) => {
        if (i > 0 && p - list[i - 1] > 1) out.push("gap-" + p);
        out.push(p);
    });
    return out;
};

export default function Pagination({ page, pageCount, total, from, to, onChange, unit = "résultats" }) {
    if (total === 0 || pageCount <= 1) {
        return total > 0 ? <p className="pg-summary pg-summary--alone">{total} {unit}</p> : null;
    }

    return (
        <nav className="pg" aria-label="Pagination">
            <p className="pg-summary">{from}–{to} sur {total} {unit}</p>
            <div className="pg-pages">
                <button type="button" className="pg-btn" onClick={() => onChange(page - 1)} disabled={page === 1}>
                    Précédent
                </button>
                {visiblePages(page, pageCount).map((p) =>
                    typeof p === "string" ? (
                        <span key={p} className="pg-gap" aria-hidden="true">…</span>
                    ) : (
                        <button
                            key={p}
                            type="button"
                            className={`pg-btn pg-num ${p === page ? "is-current" : ""}`}
                            aria-current={p === page ? "page" : undefined}
                            onClick={() => onChange(p)}
                        >
                            {p}
                        </button>
                    ),
                )}
                <button type="button" className="pg-btn" onClick={() => onChange(page + 1)} disabled={page === pageCount}>
                    Suivant
                </button>
            </div>
        </nav>
    );
}

import { useState } from "react";

// Bloque un bouton le temps d'une action asynchrone : `run(() => action())`,
// et `disabled={busy}` sur le bouton.
export function useBusy() {
  const [busy, setBusy] = useState(false);
  const run = async (action) => {
    setBusy(true);
    try {
      await action();
    } finally {
      setBusy(false);
    }
  };
  return [busy, run];
}

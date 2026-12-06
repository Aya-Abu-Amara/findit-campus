import { useEffect, useMemo, useState, useSyncExternalStore } from "react";

import { getSampleReports } from "@/data/sampleReports";
import { visibleReports } from "@/services/reportLifecycle";
import { getServerReports, getStoredReports, subscribeReports } from "@/services/reportStore";

/** All live reports (demo + student-created), newest first; expired ones are left out. */
export function useReports() {
  const stored = useSyncExternalStore(subscribeReports, getStoredReports, getServerReports);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return useMemo(
    () => visibleReports([...getSampleReports(), ...stored], Math.max(now, Date.now())),
    [stored, now],
  );
}

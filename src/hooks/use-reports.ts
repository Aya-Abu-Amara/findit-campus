import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";

import { getSampleReports } from "@/data/sampleReports";
import { visibleReports } from "@/services/reportLifecycle";
import { reportsQueryOptions } from "@/services/reportStore";

/** All live reports (samples + student-created), newest first; expired ones are left out. */
export function useReports() {
  const { data: stored } = useSuspenseQuery(reportsQueryOptions);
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

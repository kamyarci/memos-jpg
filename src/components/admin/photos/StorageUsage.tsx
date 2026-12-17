import { Suspense } from "react";

import { formatStorage } from "@/lib/format";
import { getStorageBytes } from "@/services/storage.service";

const freeBytes = 10 * 1000 ** 3;

function getWarning(percentage: number) {
  if (percentage >= 95) return "storage almost full.";
  if (percentage >= 80) return "storage above 80%.";

  return null;
}

interface StorageMeterProps {
  label: string;
  percentage?: number;
}

function StorageMeter({ label, percentage }: StorageMeterProps) {
  const warning = percentage === undefined ? null : getWarning(percentage);
  const isCritical = percentage !== undefined && percentage >= 95;

  return (
    <div className="w-56 max-w-full font-mono text-xs text-muted max-[500px]:w-full">
      <p className="flex justify-between gap-4">
        <span>{label}</span>
        {percentage !== undefined && <span>{percentage.toFixed(2)}%</span>}
      </p>

      <div aria-hidden="true" className="mt-1.5 h-0.5 bg-ink/15">
        {percentage !== undefined && percentage > 0 && (
          <div
            className={`h-full min-w-px ${
              isCritical ? "bg-red-700" : "bg-ink"
            }`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        )}
      </div>

      {warning && (
        <p className={`mt-1.5 ${isCritical ? "text-red-700" : "text-ink"}`}>
          {warning}
        </p>
      )}
    </div>
  );
}

async function MeasuredStorage() {
  const bytes = await getStorageBytes();

  if (bytes === null) return <StorageMeter label="storage unavailable" />;

  return (
    <StorageMeter
      label={`${formatStorage(bytes)} / ${formatStorage(freeBytes)}`}
      percentage={(bytes / freeBytes) * 100}
    />
  );
}

export function StorageUsage() {
  return (
    <Suspense fallback={<StorageMeter label="measuring storage..." />}>
      <MeasuredStorage />
    </Suspense>
  );
}

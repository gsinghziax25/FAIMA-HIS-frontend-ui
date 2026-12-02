"use client";

/**
 * Shimmer-based table skeleton.
 * Uses a moving highlight sweep instead of a flat pulse, which reads as
 * more "professional / HIS-grade" than a plain animate-pulse block.
 *
 * Add this once in your global CSS (e.g. globals.css) — Tailwind's
 * arbitrary keyframes don't survive a JIT purge reliably for this pattern:
 *
 * @keyframes shimmer {
 *   100% { transform: translateX(100%); }
 * }
 */

function ShimmerBlock({ className = "" }) {
  return (
    <div className={`relative overflow-hidden rounded bg-gray-200 ${className}`}>
      <div
        className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/60 to-transparent"
        style={{ animation: "shimmer 1.6s infinite" }}
      />
    </div>
  );
}

/** Single skeleton cell — width/height configurable per column */
export function TableSkeletonCell({ width = "w-full max-w-35", height = "h-4" }) {
  return <ShimmerBlock className={`${height} ${width}`} />;
}

/**
 * One full skeleton row. Pass `columns` to control how many cells and
 * roughly how wide each should look — pass an array of widths to mirror
 * your real columns (id, name, status, actions, etc).
 */
export function TableSkeletonRow({
  columns = 5,
  widths, // e.g. ["w-10", "w-40", "w-24", "w-20", "w-16"]
  withAvatar = false,
}) {
  const cellWidths =
    widths ?? Array.from({ length: columns }, (_, i) =>
      i === 0 ? "w-24" : i === columns - 1 ? "w-16" : "w-32"
    );

  return (
    <tr className="border-b border-gray-100">
      {cellWidths.map((w, i) => (
        <td key={i} className="px-4 py-3.5">
          {withAvatar && i === 0 ? (
            <div className="flex items-center gap-3">
              <ShimmerBlock className="h-8 w-8 rounded-full shrink-0" />
              <TableSkeletonCell width={w} />
            </div>
          ) : (
            <TableSkeletonCell width={w} />
          )}
        </td>
      ))}
    </tr>
  );
}

/**
 * Drop-in replacement for a loading <tbody>.
 * Usage:
 *   <tbody>
 *     {isLoading ? (
 *       <TableSkeletonBody rows={6} columns={5} withAvatar />
 *     ) : (
 *       data.map(...)
 *     )}
 *   </tbody>
 */
export function TableSkeletonBody({ rows = 6, columns = 5, widths, withAvatar = false }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <TableSkeletonRow
          key={i}
          columns={columns}
          widths={widths}
          withAvatar={withAvatar}
        />
      ))}
    </>
  );
}
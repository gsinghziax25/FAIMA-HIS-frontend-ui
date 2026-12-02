import DateTimeRangePicker from "@/components/DateTimeRangePicker";
import { useGetAgentsBestTimeTalkQuery } from "@/features/api/aiApi";
import { startOfMonth, startOfToday, format } from "date-fns";
import { Clock3, Star } from "lucide-react";
import React, { useState } from "react";

export default function BestTimeToTalk({ assistantId, CARD }) {
  const [dateRange, setDateRange] = useState(() => ({
    from: startOfMonth(startOfToday()),
    to: startOfToday(),
  }));
  const validRange = Boolean(
    dateRange?.from && dateRange?.to && dateRange.from <= dateRange.to
  );
  const { currentData, isFetching, isError } = useGetAgentsBestTimeTalkQuery(
    {
      assistant_id: assistantId,
      from_date: validRange ? format(dateRange.from, "yyyy-MM-dd") : undefined,
      to_date: validRange ? format(dateRange.to, "yyyy-MM-dd") : undefined,
    },
    { skip: !assistantId || !validRange }
  );
  const result = currentData?.data ?? currentData;
  const slots = Array.isArray(result?.slots) ? result.slots : [];
  return (
    <section className={`${CARD} flex h-full flex-col`} aria-busy={isFetching}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-blue-50 text-blue-500">
            <Clock3 className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-gray-800">
              Peak Calling Hours
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Based on call connection and appointment rate
            </p>
          </div>
        </div>
        <div className="shrink-0 [&_label]:sr-only">
          <DateTimeRangePicker
            className="w-[170px] [&_.dtr-trigger]:!h-8 [&_.dtr-trigger]:!min-h-8 [&_.dtr-trigger]:!px-2 [&_.dtr-trigger]:!py-1 [&_.dtr-trigger]:!text-xs"
            value={dateRange}
            onChange={setDateRange}
            showTime={false}
            showPresets={true}
            maxDate={new Date()}
          />
        </div>
      </div>

      {!assistantId ? (
        <p className="mt-4 text-sm text-slate-500">
          Select an assistant to see recommended times.
        </p>
      ) : !validRange ? (
        <p className="mt-4 text-sm text-slate-500">
          Select a valid date range.
        </p>
      ) : isFetching ? (
        <div
          className="mt-4 space-y-3"
          role="status"
          aria-label="Loading best times"
        >
          {[0, 1].map((key) => (
            <div
              key={key}
              className="h-36 animate-pulse rounded-xl bg-slate-50"
            />
          ))}
        </div>
      ) : isError ? (
        <p role="alert" className="mt-4 text-sm text-red-600">
          Unable to load best times to talk.
        </p>
      ) : (
        <>
          {result?.best_slot && (
            <div className="mb-4 mt-3 inline-flex items-center gap-2 self-start rounded-full bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-600">
              <Star className="h-4 w-4 fill-current" />
              Recommended by system: {result.best_slot}
            </div>
          )}
          {slots.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No call activity for the selected period.
            </p>
          ) : (
            <div className="relative mt-3 min-h-[200px] flex-1">
              <div
                className="scrollbarstyle absolute inset-0 space-y-3 overflow-y-auto overscroll-contain pe-2"
                tabIndex={0}
                role="region"
                aria-label="Best time slots"
              >
                {slots.map((slot) => {
                  const hours =
                    (Number(slot.end_hour) - Number(slot.start_hour) + 24) % 24;
                  return (
                    <article
                      key={`${slot.start_hour}-${slot.end_hour}`}
                      className="rounded-xl border border-blue-100 bg-gradient-to-br from-white to-blue-50/20 p-3 sm:p-4"
                    >
                      <div className="grid grid-cols-[85px_minmax(0,1fr)] gap-3">
                        <div className="border-e border-blue-100 pe-2">
                          <h3 className="text-sm font-semibold text-slate-800">
                            {slot.label}
                          </h3>
                          <p className="mt-1 text-xs text-slate-500">
                            ({hours} {hours === 1 ? "hour" : "hours"})
                          </p>
                        </div>
                        <div className="min-w-0">
                          <dl className="grid grid-cols-3 divide-x divide-blue-100">
                            {[
                              { label: "Total Calls", value: slot.total_calls },
                              {
                                label: "Answered",
                                value: slot.answered,
                                rate: true,
                              },
                              {
                                label: "Appointments",
                                value: slot.appointments_booked,
                                green: true,
                              },
                            ].map((metric, index) => (
                              <div
                                key={metric.label}
                                className={index ? "ps-2" : "pe-2"}
                              >
                                <dt className="break-words text-[10px] text-slate-500 sm:text-xs">
                                  {metric.label}
                                </dt>
                                <dd
                                  className={`mt-1 text-base font-semibold ${
                                    metric.green
                                      ? "text-emerald-500"
                                      : "text-slate-800"
                                  }`}
                                >
                                  {metric.value ?? 0}
                                </dd>
                                {metric.rate && (
                                  <dd className="text-[11px] text-slate-500">
                                    (
                                    {Math.round(
                                      (Number(slot.answer_rate) || 0) * 100
                                    )}
                                    %)
                                  </dd>
                                )}
                              </div>
                            ))}
                          </dl>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

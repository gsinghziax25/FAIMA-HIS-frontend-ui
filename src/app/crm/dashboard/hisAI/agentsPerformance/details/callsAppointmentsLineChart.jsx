import { useGetCallsVsAppointmentsQuery } from "@/features/api/aiApi";
import React, { useMemo, useState } from "react";
import DateTimeRangePicker from "@/components/DateTimeRangePicker";
import { format } from "date-fns";
import {
  Area,
  AreaChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function CallsAppointmentsLineChart({ CARD, assistantId }) {
  const [dateRange, setDateRange] = useState({ from: null, to: null });
  const validRange = Boolean(
    dateRange?.from && dateRange?.to && dateRange.from <= dateRange.to
  );
  const {
    currentData: callsVsAppointmentData,
    isFetching: callsVsAppointmentsLoading,
    isError: callsVsAppointmentsError,
  } = useGetCallsVsAppointmentsQuery(
    {
      assistant_id: assistantId,
      ...(validRange
        ? {
            from_date: format(dateRange.from, "yyyy-MM-dd"),
            to_date: format(dateRange.to, "yyyy-MM-dd"),
          }
        : {}),
    },
    { skip: !assistantId }
  );

  const TREND_DATA = useMemo(() => {
    if (!callsVsAppointmentData?.days?.length) {
      return [];
    }

    return callsVsAppointmentData.days.map((item) => {
      const date = new Date(`${item.date}T00:00:00`);

      const formattedDate = date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });

      return {
        date: formattedDate,
        fullDate: item.date,
        calls: item.calls ?? 0,
        appointments: item.appointments_booked ?? 0,
      };
    });
  }, [callsVsAppointmentData]);

  const TREND_SERIES = [
    {
      key: "calls",
      name: "Completed Calls",
      color: "#2f80ff",
      fillOpacity: 0.12,
    },
    {
      key: "appointments",
      name: "Booked Appointments",
      color: "#10b981",
      fillOpacity: 0.15,
    },
  ];

  function TrendTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null;

    const fullDate = payload?.[0]?.payload?.fullDate;

    let tooltipDate = label;

    if (fullDate) {
      const date = new Date(`${fullDate}T00:00:00`);

      tooltipDate = date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    }

    return (
      <div className="min-w-[220px] rounded-xl border border-slate-100 bg-white p-3 text-xs shadow-md">
        <p className="mb-2 font-medium text-slate-600">{tooltipDate}</p>

        {payload.map((item) => (
          <div
            key={item.dataKey}
            className="mt-2 flex items-center gap-2 text-slate-500"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: item.color,
              }}
            />

            <span>{item.name}</span>

            <span className="ms-auto ps-4 font-medium text-slate-700">
              {item.value}
            </span>
          </div>
        ))}
      </div>
    );
  }

  const AXIS_PROPS = {
    tickLine: false,
    axisLine: { stroke: "#dce5f1" },
    tick: {
      fill: "#7183a4",
      fontSize: 11,
    },
  };

  const maxValue = useMemo(() => {
    if (!TREND_DATA.length) {
      return 10;
    }

    const max = Math.max(
      ...TREND_DATA.flatMap((item) => [item.calls, item.appointments])
    );

    if (max === 0) {
      return 10;
    }

    // Add some space above the highest point
    return Math.ceil((max * 1.2) / 5) * 5;
  }, [TREND_DATA]);

  return (
    <div className={CARD}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-gray-800">
            Calls &amp; Appointments
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Completed calls and booked appointments trend.
          </p>
        </div>
        <div className="max-w-full [&_label]:sr-only">
          <DateTimeRangePicker
            className="w-[190px] max-w-full [&_.dtr-trigger]:!h-8 [&_.dtr-trigger]:!min-h-8 [&_.dtr-trigger]:!px-2 [&_.dtr-trigger]:!py-1 [&_.dtr-trigger]:!text-xs"
            value={dateRange}
            onChange={setDateRange}
            showTime={false}
            showPresets={true}
            maxDate={new Date()}
          />
        </div>
      </div>

      {/* Legend */}
      <div className="my-1.5 flex justify-end gap-3.5 text-[11px] text-gray-500">
        {TREND_SERIES.map(({ key, name, color }) => (
          <span key={key} className="inline-flex items-center gap-1.5">
            <i
              className="inline-block h-2 w-2 rounded-full"
              style={{
                backgroundColor: color,
              }}
            />

            {name}
          </span>
        ))}
      </div>

      <div
        className="mt-5 h-[260px] w-full min-w-0 sm:h-[300px]"
        role="img"
        aria-label="Completed calls and booked appointments trend"
      >
        {/* Loading */}
        {callsVsAppointmentsLoading ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">
            Loading chart...
          </div>
        ) : callsVsAppointmentsError ? (
          /* Error */
          <div className="flex h-full items-center justify-center text-sm text-red-500">
            Failed to load calls and appointments data.
          </div>
        ) : !TREND_DATA.length ? (
          /* Empty */
          <div className="flex h-full items-center justify-center text-sm text-slate-500">
            No calls or appointments data available.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <AreaChart
              data={TREND_DATA}
              margin={{
                top: 25,
                right: 24,
                bottom: 5,
                left: 0,
              }}
              accessibilityLayer
            >
              {/* Gradient */}
              <defs>
                {TREND_SERIES.map(({ key, color, fillOpacity }) => (
                  <linearGradient
                    key={key}
                    id={`${key}Fill`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor={color}
                      stopOpacity={fillOpacity}
                    />

                    <stop offset="100%" stopColor={color} stopOpacity={0.01} />
                  </linearGradient>
                ))}
              </defs>

              <CartesianGrid vertical={false} stroke="#e8eef8" />

              {/* X Axis */}
              <XAxis
                dataKey="date"
                {...AXIS_PROPS}
                tickMargin={12}
                minTickGap={35}
                interval="preserveStartEnd"
                padding={{
                  left: 16,
                  right: 16,
                }}
              />

              {/* Y Axis */}
              <YAxis
                domain={[0, maxValue]}
                allowDecimals={false}
                width={38}
                {...AXIS_PROPS}
              />

              {/* Tooltip */}
              <Tooltip
                content={<TrendTooltip />}
                cursor={{
                  stroke: "#cbd5e1",
                  strokeDasharray: "4 4",
                }}
              />

              {/* Lines */}
              {TREND_SERIES.map(({ key, name, color }) => (
                <Area
                  key={key}
                  type="monotone"
                  dataKey={key}
                  name={name}
                  stroke={color}
                  strokeWidth={2}
                  fill={`url(#${key}Fill)`}
                  dot={{
                    r: 3,
                    fill: color,
                    strokeWidth: 0,
                  }}
                  activeDot={{
                    r: 5,
                    stroke: "#fff",
                    strokeWidth: 2,
                  }}
                >
                  <LabelList
                    dataKey={key}
                    position="top"
                    offset={10}
                    fill={color}
                    fontSize={11}
                  />
                </Area>
              ))}
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

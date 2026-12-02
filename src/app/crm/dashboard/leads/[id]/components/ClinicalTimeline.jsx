"use client";
import { useClinicalTimelineByIdQuery } from '@/features/api/leadApi';
import { useAuth } from '@/hooks/useAuth';
import { useT } from '@/lib/i18n/useT';
import { dateLocale, timeLocale } from '@/lib/i18n/format';
import { keySlug } from '@/lib/i18n/slug';
import { useTranslation } from 'react-i18next';
import React from 'react';
import {
  FiCalendar,
  FiActivity,
  FiFileText,
  FiClipboard,
} from 'react-icons/fi';

// ─── Config ──── 

const EVENT_CONFIG = {
  Appointment: {
    icon: FiCalendar,
    iconBg:    'bg-blue-50',
    iconColor: 'text-blue-500',
    badge:     'bg-blue-50 text-blue-600',
  },
  CrmActivity: {
    icon: FiActivity,
    iconBg:    'bg-green-50',
    iconColor: 'text-green-600',
    badge:     'bg-green-50 text-green-700',
  },
  Note: {
    icon: FiFileText,
    iconBg:    'bg-gray-50',
    iconColor: 'text-gray-500',
    badge:     'bg-gray-100 text-gray-600',
  },
  OpdVisit: {
    icon: FiClipboard,
    iconBg:    'bg-purple-50',
    iconColor: 'text-purple-600',
    badge:     'bg-purple-50 text-purple-700',
  },
};

const FALLBACK_CONFIG = {
  icon: FiActivity,
  iconBg:    'bg-gray-50',
  iconColor: 'text-gray-400',
  badge:     'bg-gray-100 text-gray-500',
};

const STATUS_CONFIG = {
  Pending:    'bg-amber-50 text-amber-600 border border-amber-200',
  Completed:  'bg-green-50 text-green-700 border border-green-200',
  Cancelled:  'bg-red-50 text-red-500 border border-red-200',
  InProgress: 'bg-blue-50 text-blue-600 border border-blue-200',
};

// ─── Helpers ───

const formatDate = (d, lang) => {
  const date = new Date(d);
  return `${date.toLocaleDateString(dateLocale(lang), {
    day:   '2-digit',
    month: 'short',
    year:  'numeric',
  })} ${date.toLocaleTimeString(timeLocale(lang), {
    hour:   '2-digit',
    minute: '2-digit',
  })}`;
};

// Derive sub-type from title prefix e.g. "Appointment: Foo" → "Appointment"
const resolveEventType = (item) => {
  const prefix = item.title?.split(':')?.[0]?.trim();
  if (prefix && EVENT_CONFIG[prefix]) return prefix;
  if (EVENT_CONFIG[item.eventType]) return item.eventType;
  return null;
};

// ─── TimelineItem ───

const TimelineItem = ({ item, isLast }) => {
  const t = useT('crm');
  const { i18n } = useTranslation();
  const lang = i18n.language;
  const type   = resolveEventType(item);
  const config = type ? EVENT_CONFIG[type] : FALLBACK_CONFIG;
  const Icon   = config.icon;

  const statusClass =
    STATUS_CONFIG[item.status] || 'bg-gray-100 text-gray-500 border border-gray-200';

  // Strip the "EventType: " prefix from title for cleaner display
  const cleanTitle = item.title?.includes(':')
    ? item.title.split(':').slice(1).join(':').trim()
    : item.title;

  return (
    <div className="relative flex gap-4">
      {/* Icon + spine */}
      <div className="flex flex-col items-center shrink-0">
        <div className={`w-9 h-9 rounded-full ${config.iconBg} flex items-center justify-center z-10 border border-white shadow-sm`}>
          <Icon className={`w-4 h-4 ${config.iconColor}`} />
        </div>
        {!isLast && <div className="w-[2px] bg-gray-200 flex-1 mt-1" />}
      </div>

      {/* Card */}
      <div className="flex-1 pb-5">
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">

          {/* Header */}
          <div className="flex items-start justify-between gap-3 px-4 py-3 bg-gray-50 border-b border-gray-100">
            <div className="flex flex-col gap-1 min-w-0">
              <span className={`self-start text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${config.badge}`}>
                {t(`leadsD.timeline.types.${type || 'event'}`)}
              </span>
              <p className="text-sm font-semibold text-gray-800 leading-snug">
                {cleanTitle}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              <span className="text-xs text-gray-400 whitespace-nowrap">
                <bdi>{formatDate(item.eventDate, lang)}</bdi>
              </span>
              {item.status && (
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${statusClass}`}>
                  {t(`leadsD.timeline.status.${keySlug(item.status)}`, { defaultValue: item.status })}
                </span>
              )}
            </div>
          </div>

          {/* Body */}
          {(item.description || item.performedBy) && (
            <div className="px-4 py-3 space-y-1.5">
              {item.description && (
                <p className="text-sm text-gray-500 leading-relaxed">{item.description}</p>
              )}
              {item.performedBy && (
                <p className="text-xs text-gray-400">
                  {t('leadsD.timeline.performedBy')}{' '}
                  <span className="font-medium text-gray-600">{item.performedBy}</span>
                </p>
              )}
            </div>
          )}

          {/* Related ID pill */}
          {item.relatedId && (
            <div className="px-4 pb-3">
              <span
                title={t('leadsD.timeline.relatedId', { id: item.relatedId })}
                className="text-[10px] font-mono text-gray-400 bg-gray-100 px-2 py-0.5 rounded-md cursor-default"
              >
                {t('leadsD.timeline.ref')}: <bdi>{item.relatedId.slice(0, 8)}…</bdi>
              </span>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

// ─── Main ───

const ClinicalTimeline = ({ leadId }) => {
  const t = useT('crm');
  const { user } = useAuth();
  const tenantId = user?.userData?.user?.tenantId;

  const { data, isLoading, isError } = useClinicalTimelineByIdQuery({
    id: leadId,
    tenantId,
  });

  const timelineData = data?.data || [];
  const sorted = [...timelineData].sort(
    (a, b) => new Date(b.eventDate) - new Date(a.eventDate)
  );

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="flex flex-col gap-2 pt-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-4">
            <div className="flex flex-col items-center shrink-0">
              <div className="w-9 h-9 rounded-full bg-gray-100 animate-pulse" />
              <div className="w-[2px] bg-gray-100 flex-1 mt-1 min-h-[60px]" />
            </div>
            <div className="flex-1 pb-5">
              <div className="h-20 bg-gray-100 rounded-xl animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Error
  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center gap-2">
        <span className="text-3xl">⚠️</span>
        <p className="text-sm text-gray-400">{t('leadsD.timeline.loadError')}</p>
      </div>
    );
  }

  // Empty
  if (sorted.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center gap-2">
        <FiCalendar className="w-8 h-8 text-gray-200" />
        <p className="text-sm text-gray-400">{t('leadsD.timeline.empty')}</p>
      </div>
    );
  }

  // Timeline
  return (
    <div className="pt-2">
      {sorted.map((item, i) => (
        <TimelineItem
          key={item.relatedId ?? i}
          item={item}
          isLast={i === sorted.length - 1}
        />
      ))}
    </div>
  );
};

export default ClinicalTimeline;
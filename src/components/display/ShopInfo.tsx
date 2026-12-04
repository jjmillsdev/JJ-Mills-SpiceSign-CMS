import React, { useState, useEffect } from 'react';
import {
  Clock,
  MapPin,
  Sparkles,
  Wifi,
  WifiOff,
  Calendar,
  ChevronDown,
  X,
  CheckCircle,
  AlertCircle,
  Sun,
  Moon,
  Ban,
} from 'lucide-react';
import { ShopSettings } from '../../types';

interface ShopInfoProps {
  settings: ShopSettings;
  isOnline: boolean;
  onOpenSupabase?: () => void;
}

export const ShopInfo: React.FC<ShopInfoProps> = ({ settings, isOnline, onOpenSupabase }) => {
  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  const [currentDayIndex, setCurrentDayIndex] = useState<number>(new Date().getDay()); // 0 = Sun, 1 = Mon, ..., 3 = Wed, 6 = Sat
  const [showScheduleModal, setShowScheduleModal] = useState<boolean>(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentDayIndex(now.getDay());
      // Format time in 12h format
      setCurrentTime(
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
      // Format date
      setCurrentDate(
        now.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Format time string HH:mm to 12h AM/PM
  const formatTime = (timeStr?: string) => {
    if (!timeStr) return '';
    try {
      const [hours, minutes] = timeStr.split(':');
      const h = parseInt(hours, 10);
      const ampm = h >= 12 ? 'PM' : 'AM';
      const formattedH = h % 12 || 12;
      return `${formattedH}:${minutes} ${ampm}`;
    } catch {
      return timeStr;
    }
  };

  // Schedule resolution helpers
  const weekdaysOpen = settings.schedule?.weekdays_opening || settings.opening_time || '09:00';
  const weekdaysClose = settings.schedule?.weekdays_closing || settings.closing_time || '21:00';

  const wednesdayStatus = settings.schedule?.wednesday_status || settings.wednesday_status || 'closed';
  const wednesdayOpen = settings.schedule?.wednesday_opening || settings.wednesday_opening || '09:00';
  const wednesdayClose = settings.schedule?.wednesday_closing || settings.wednesday_closing || '14:00';
  const wednesdayNote = settings.schedule?.wednesday_note || settings.wednesday_note || 'Closed on Wednesday for Fresh Milling & Maintenance';

  const weekendSame = settings.schedule?.weekend_same_hours ?? settings.weekend_same_hours ?? false;
  const saturdayOpen = settings.schedule?.saturday_opening || settings.saturday_opening || '08:30';
  const saturdayClose = settings.schedule?.saturday_closing || settings.saturday_closing || '22:00';
  const sundayOpen = weekendSame
    ? saturdayOpen
    : settings.schedule?.sunday_opening || settings.sunday_opening || '08:30';
  const sundayClose = weekendSame
    ? saturdayClose
    : settings.schedule?.sunday_closing || settings.sunday_closing || '20:00';

  // Determine Today's specific hours & open/closed status
  const getTodaySchedule = () => {
    // 0 = Sunday, 1 = Mon, 2 = Tue, 3 = Wed, 4 = Thu, 5 = Fri, 6 = Sat
    if (currentDayIndex === 3) {
      // Wednesday
      if (wednesdayStatus === 'closed') {
        return {
          isClosedToday: true,
          label: 'Wednesday (Milling Day)',
          openTime: '',
          closeTime: '',
          note: wednesdayNote || 'Closed for Fresh Spice Milling',
        };
      }
      if (wednesdayStatus === 'custom') {
        return {
          isClosedToday: false,
          label: 'Wednesday (Half Day)',
          openTime: wednesdayOpen,
          closeTime: wednesdayClose,
          note: wednesdayNote,
        };
      }
      return {
        isClosedToday: false,
        label: 'Wednesday',
        openTime: weekdaysOpen,
        closeTime: weekdaysClose,
        note: '',
      };
    }

    if (currentDayIndex === 6) {
      // Saturday
      return {
        isClosedToday: false,
        label: 'Saturday',
        openTime: saturdayOpen,
        closeTime: saturdayClose,
        note: 'Weekend Schedule',
      };
    }

    if (currentDayIndex === 0) {
      // Sunday
      return {
        isClosedToday: false,
        label: 'Sunday',
        openTime: sundayOpen,
        closeTime: sundayClose,
        note: 'Weekend Schedule',
      };
    }

    // Regular Weekdays: Mon(1), Tue(2), Thu(4), Fri(5)
    const dayNames = ['Sun', 'Monday', 'Tuesday', 'Wed', 'Thursday', 'Friday', 'Sat'];
    return {
      isClosedToday: false,
      label: dayNames[currentDayIndex] || 'Weekday',
      openTime: weekdaysOpen,
      closeTime: weekdaysClose,
      note: 'Regular Weekday',
    };
  };

  const today = getTodaySchedule();

  // Check if currently open right now
  const checkIfOpenNow = () => {
    if (today.isClosedToday) return false;
    if (!today.openTime || !today.closeTime) return false;

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const [openH, openM] = today.openTime.split(':').map((v) => parseInt(v, 10));
    const [closeH, closeM] = today.closeTime.split(':').map((v) => parseInt(v, 10));

    const openMinutes = openH * 60 + openM;
    const closeMinutes = closeH * 60 + closeM;

    return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
  };

  const isOpenNow = checkIfOpenNow();

  return (
    <>
      <footer className="w-full bg-neutral-950/95 backdrop-blur-md border-t border-neutral-800 text-neutral-300 py-2.5 px-4 sm:px-6 flex flex-col gap-2 z-30 shadow-2xl">
        {/* Top Row: All Opening Times permanently displayed across the screen */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5">
          {/* Section Title & Live Status Indicator */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-2 bg-neutral-900/90 px-3 py-1.5 rounded-xl border border-neutral-800 shadow-sm">
              <span className="relative flex h-2.5 w-2.5">
                {isOpenNow ? (
                  <>
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                  </>
                ) : today.isClosedToday ? (
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
                ) : (
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
                )}
              </span>
              <Clock className="w-4 h-4 text-amber-400" />
              <div className="text-xs">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
                  Operating Hours
                </span>
                <span
                  className={`text-xs font-black tracking-tight ${
                    isOpenNow
                      ? 'text-emerald-400'
                      : today.isClosedToday
                      ? 'text-rose-400'
                      : 'text-amber-400'
                  }`}
                >
                  {isOpenNow
                    ? `Open Now until ${formatTime(today.closeTime)}`
                    : today.isClosedToday
                    ? 'Closed Today (Milling)'
                    : `Closed (Opens ${formatTime(today.openTime)})`}
                </span>
              </div>
            </div>
          </div>

          {/* All 4 Weekly Opening Time Blocks Displayed Directly on Screen */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 flex-1">
            {/* 1. Weekdays (Mon, Tue, Thu, Fri) */}
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${
                currentDayIndex === 1 || currentDayIndex === 2 || currentDayIndex === 4 || currentDayIndex === 5
                  ? 'bg-amber-950/70 border-amber-500/80 shadow-md shadow-amber-500/20 ring-1 ring-amber-400'
                  : 'bg-neutral-900/80 border-neutral-800/80'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                  currentDayIndex === 1 || currentDayIndex === 2 || currentDayIndex === 4 || currentDayIndex === 5
                    ? 'bg-amber-500 text-neutral-950'
                    : 'bg-neutral-800 text-neutral-400'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-neutral-300 truncate">
                    Mon, Tue, Thu, Fri
                  </span>
                  {(currentDayIndex === 1 || currentDayIndex === 2 || currentDayIndex === 4 || currentDayIndex === 5) && (
                    <span className="px-1.5 py-0.2 rounded bg-emerald-500/30 text-emerald-300 text-[9px] font-black tracking-wider">
                      TODAY
                    </span>
                  )}
                </div>
                <span className="text-xs font-black text-amber-300 font-mono tracking-tight block truncate">
                  {formatTime(weekdaysOpen)} &mdash; {formatTime(weekdaysClose)}
                </span>
              </div>
            </div>

            {/* 2. Wednesday (Special Milling Day / Custom Hours) */}
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${
                currentDayIndex === 3
                  ? 'bg-amber-950/70 border-amber-500/80 shadow-md shadow-amber-500/20 ring-1 ring-amber-400'
                  : 'bg-neutral-900/80 border-neutral-800/80'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                  currentDayIndex === 3
                    ? 'bg-amber-500 text-neutral-950'
                    : wednesdayStatus === 'closed'
                    ? 'bg-rose-950/80 text-rose-400 border border-rose-800/40'
                    : 'bg-neutral-800 text-neutral-400'
                }`}
              >
                {wednesdayStatus === 'closed' ? (
                  <Ban className="w-3.5 h-3.5" />
                ) : (
                  <Clock className="w-3.5 h-3.5" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-neutral-300 truncate">Wednesday</span>
                  {currentDayIndex === 3 && (
                    <span className="px-1.5 py-0.2 rounded bg-emerald-500/30 text-emerald-300 text-[9px] font-black tracking-wider">
                      TODAY
                    </span>
                  )}
                </div>
                {wednesdayStatus === 'closed' ? (
                  <span className="text-xs font-black text-rose-400 font-mono tracking-tight block truncate">
                    ⛔ Closed (Milling)
                  </span>
                ) : wednesdayStatus === 'custom' ? (
                  <span className="text-xs font-black text-amber-300 font-mono tracking-tight block truncate">
                    {formatTime(wednesdayOpen)} &mdash; {formatTime(wednesdayClose)}
                  </span>
                ) : (
                  <span className="text-xs font-black text-amber-300 font-mono tracking-tight block truncate">
                    {formatTime(weekdaysOpen)} &mdash; {formatTime(weekdaysClose)}
                  </span>
                )}
              </div>
            </div>

            {/* 3. Saturday */}
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${
                currentDayIndex === 6
                  ? 'bg-amber-950/70 border-amber-500/80 shadow-md shadow-amber-500/20 ring-1 ring-amber-400'
                  : 'bg-neutral-900/80 border-neutral-800/80'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                  currentDayIndex === 6
                    ? 'bg-amber-500 text-neutral-950'
                    : 'bg-neutral-800 text-neutral-400'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-neutral-300 truncate">Saturday</span>
                  {currentDayIndex === 6 && (
                    <span className="px-1.5 py-0.2 rounded bg-emerald-500/30 text-emerald-300 text-[9px] font-black tracking-wider">
                      TODAY
                    </span>
                  )}
                </div>
                <span className="text-xs font-black text-amber-300 font-mono tracking-tight block truncate">
                  {formatTime(saturdayOpen)} &mdash; {formatTime(saturdayClose)}
                </span>
              </div>
            </div>

            {/* 4. Sunday */}
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${
                currentDayIndex === 0
                  ? 'bg-amber-950/70 border-amber-500/80 shadow-md shadow-amber-500/20 ring-1 ring-amber-400'
                  : 'bg-neutral-900/80 border-neutral-800/80'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                  currentDayIndex === 0
                    ? 'bg-amber-500 text-neutral-950'
                    : 'bg-neutral-800 text-neutral-400'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-neutral-300 truncate">Sunday</span>
                  {currentDayIndex === 0 && (
                    <span className="px-1.5 py-0.2 rounded bg-emerald-500/30 text-emerald-300 text-[9px] font-black tracking-wider">
                      TODAY
                    </span>
                  )}
                </div>
                <span className="text-xs font-black text-amber-300 font-mono tracking-tight block truncate">
                  {formatTime(sundayOpen)} &mdash; {formatTime(sundayClose)}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Schedule Modal / Full Details Popover Link */}
          <button
            onClick={() => setShowScheduleModal(true)}
            className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-amber-300 text-[11px] font-semibold rounded-xl border border-neutral-800 hover:border-amber-500/40 transition-all shrink-0 cursor-pointer"
            title="Open Detailed Weekly Operating Schedule"
          >
            <Calendar className="w-3.5 h-3.5 text-amber-400" />
            <span>Full Schedule</span>
            <ChevronDown className="w-3 h-3 text-neutral-500" />
          </button>
        </div>

        {/* Bottom Sub-Row: Location, Special Notice & Real-time Live Clock */}
        <div className="flex items-center justify-between gap-4 pt-1.5 border-t border-neutral-800/60 text-xs">
          {/* Location */}
          <div className="flex items-center gap-1.5 text-neutral-400 shrink-0">
            <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span className="font-medium text-[11px] truncate max-w-[280px] sm:max-w-none">
              {settings.location}
            </span>
          </div>

          {/* Special Notice Banner */}
          {settings.special_notice && (
            <div className="flex-1 max-w-xl mx-2 overflow-hidden hidden md:block">
              <div className="flex items-center gap-2 bg-amber-950/40 border border-amber-500/30 px-3 py-0.5 rounded-full">
                <Sparkles className="w-3 h-3 text-amber-400 shrink-0 animate-spin" />
                <p className="text-[11px] text-amber-200 font-medium truncate">
                  {settings.special_notice}
                </p>
              </div>
            </div>
          )}

          {/* Live Sync Status & Real-time Clock */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={onOpenSupabase}
              className={`flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border transition-all cursor-pointer hover:scale-105 ${
                isOnline
                  ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/40 hover:bg-emerald-900/80'
                  : 'bg-amber-950/60 text-amber-300 border-amber-800/40 hover:bg-amber-900/80'
              }`}
              title="Click to check Supabase Database Connectivity & Settings"
            >
              {isOnline ? (
                <>
                  <Wifi className="w-2.5 h-2.5 text-emerald-400" />
                  <span>Live Synced</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-2.5 h-2.5 text-amber-400" />
                  <span>Offline Cached</span>
                </>
              )}
            </button>

            {/* Digital Clock */}
            <div className="flex items-center gap-2 text-right">
              <span className="text-xs font-bold text-white font-mono tracking-wider">
                {currentTime}
              </span>
              <span className="text-[10px] text-neutral-400 font-medium hidden sm:inline">
                &bull; {currentDate}
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* Weekly Operating Hours Modal Popover */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div
            className="bg-neutral-900 border border-neutral-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-5 animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-white">Weekly Operating Hours</h3>
                  <p className="text-xs text-neutral-400">{settings.shop_name} &bull; Colombo Outlet</p>
                </div>
              </div>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Schedule List */}
            <div className="space-y-2.5">
              {/* Mon, Tue, Thu, Fri */}
              <div
                className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between ${
                  currentDayIndex === 1 || currentDayIndex === 2 || currentDayIndex === 4 || currentDayIndex === 5
                    ? 'bg-amber-950/40 border-amber-500/40 shadow-lg'
                    : 'bg-neutral-950/60 border-neutral-800/80'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-amber-400">
                    <Sun className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-white">Mon, Tue, Thu, Fri</span>
                      {(currentDayIndex === 1 || currentDayIndex === 2 || currentDayIndex === 4 || currentDayIndex === 5) && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                          TODAY
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-neutral-400">Regular Weekdays</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-black text-white font-mono">
                    {formatTime(weekdaysOpen)} &mdash; {formatTime(weekdaysClose)}
                  </span>
                </div>
              </div>

              {/* Wednesday */}
              <div
                className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between ${
                  currentDayIndex === 3
                    ? 'bg-amber-950/40 border-amber-500/40 shadow-lg'
                    : 'bg-neutral-950/60 border-neutral-800/80'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-xl border flex items-center justify-center ${
                      wednesdayStatus === 'closed'
                        ? 'bg-rose-950/60 border-rose-800/60 text-rose-400'
                        : 'bg-neutral-900 border-neutral-800 text-amber-400'
                    }`}
                  >
                    {wednesdayStatus === 'closed' ? <Ban className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-white">Wednesday</span>
                      {currentDayIndex === 3 && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                          TODAY
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-amber-400/90 font-medium">
                      {wednesdayStatus === 'closed'
                        ? wednesdayNote || 'Closed for Fresh Milling & Maintenance'
                        : wednesdayStatus === 'custom'
                        ? 'Custom Hours / Half Day'
                        : 'Same as Weekdays'}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  {wednesdayStatus === 'closed' ? (
                    <span className="text-xs font-bold text-rose-400 uppercase tracking-wider px-2.5 py-1 rounded-lg bg-rose-950/60 border border-rose-800/60">
                      Closed
                    </span>
                  ) : wednesdayStatus === 'custom' ? (
                    <span className="text-sm font-black text-amber-300 font-mono">
                      {formatTime(wednesdayOpen)} &mdash; {formatTime(wednesdayClose)}
                    </span>
                  ) : (
                    <span className="text-sm font-black text-white font-mono">
                      {formatTime(weekdaysOpen)} &mdash; {formatTime(weekdaysClose)}
                    </span>
                  )}
                </div>
              </div>

              {/* Saturday */}
              <div
                className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between ${
                  currentDayIndex === 6
                    ? 'bg-amber-950/40 border-amber-500/40 shadow-lg'
                    : 'bg-neutral-950/60 border-neutral-800/80'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-amber-400">
                    <Moon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-white">Saturday</span>
                      {currentDayIndex === 6 && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                          TODAY
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-neutral-400">Weekend Extended Hours</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-black text-amber-300 font-mono">
                    {formatTime(saturdayOpen)} &mdash; {formatTime(saturdayClose)}
                  </span>
                </div>
              </div>

              {/* Sunday */}
              <div
                className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between ${
                  currentDayIndex === 0
                    ? 'bg-amber-950/40 border-amber-500/40 shadow-lg'
                    : 'bg-neutral-950/60 border-neutral-800/80'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-amber-400">
                    <Sun className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-white">Sunday</span>
                      {currentDayIndex === 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                          TODAY
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-neutral-400">Sunday Schedule</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-black text-amber-300 font-mono">
                    {formatTime(sundayOpen)} &mdash; {formatTime(sundayClose)}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer note */}
            <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800/80 text-center">
              <p className="text-xs text-neutral-400">
                To order or place wholesale spice milling requests during or outside operating hours, scan any product QR code or WhatsApp{' '}
                <span className="text-amber-400 font-bold">+{settings.whatsapp_number}</span>.
              </p>
            </div>

            <div className="flex justify-end pt-1">
              <button
                onClick={() => setShowScheduleModal(false)}
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs rounded-xl shadow-lg transition-all"
              >
                Close Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

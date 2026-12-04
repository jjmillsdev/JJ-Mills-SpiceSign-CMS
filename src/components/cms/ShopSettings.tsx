import React, { useState } from 'react';
import {
  Save,
  Store,
  Clock,
  MessageSquare,
  Phone,
  Music,
  MapPin,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Coins,
  Calendar,
  Sun,
  Moon,
  Ban,
  Check,
  Flame,
} from 'lucide-react';
import { ShopSettings, ShopSchedule } from '../../types';

interface ShopSettingsProps {
  settings: ShopSettings;
  onSaveSettings: (settingsData: Partial<ShopSettings>) => Promise<void>;
}

export const ShopSettingsPage: React.FC<ShopSettingsProps> = ({
  settings,
  onSaveSettings,
}) => {
  const [shopName, setShopName] = useState<string>(settings.shop_name || 'JJ Mills');
  const [tagline, setTagline] = useState<string>(
    settings.tagline || 'Authentic Curry Processing & Spice Blends'
  );
  const [location, setLocation] = useState<string>(
    settings.location || 'Main Street, Pettah, Colombo 11, Sri Lanka'
  );

  // Weekdays (Mon, Tue, Thu, Fri)
  const [weekdaysOpening, setWeekdaysOpening] = useState<string>(
    settings.schedule?.weekdays_opening || settings.opening_time || '09:00'
  );
  const [weekdaysClosing, setWeekdaysClosing] = useState<string>(
    settings.schedule?.weekdays_closing || settings.closing_time || '21:00'
  );

  // Wednesday special schedule
  const [wednesdayStatus, setWednesdayStatus] = useState<'closed' | 'custom' | 'same_as_weekdays'>(
    settings.schedule?.wednesday_status || settings.wednesday_status || 'closed'
  );
  const [wednesdayOpening, setWednesdayOpening] = useState<string>(
    settings.schedule?.wednesday_opening || settings.wednesday_opening || '09:00'
  );
  const [wednesdayClosing, setWednesdayClosing] = useState<string>(
    settings.schedule?.wednesday_closing || settings.wednesday_closing || '14:00'
  );
  const [wednesdayNote, setWednesdayNote] = useState<string>(
    settings.schedule?.wednesday_note ||
      settings.wednesday_note ||
      'Closed on Wednesday for Fresh Milling & Maintenance'
  );

  // Weekends (Saturday & Sunday)
  const [weekendSameHours, setWeekendSameHours] = useState<boolean>(
    settings.schedule?.weekend_same_hours ?? settings.weekend_same_hours ?? false
  );
  const [saturdayOpening, setSaturdayOpening] = useState<string>(
    settings.schedule?.saturday_opening || settings.saturday_opening || '08:30'
  );
  const [saturdayClosing, setSaturdayClosing] = useState<string>(
    settings.schedule?.saturday_closing || settings.saturday_closing || '22:00'
  );
  const [sundayOpening, setSundayOpening] = useState<string>(
    settings.schedule?.sunday_opening || settings.sunday_opening || '08:30'
  );
  const [sundayClosing, setSundayClosing] = useState<string>(
    settings.schedule?.sunday_closing || settings.sunday_closing || '20:00'
  );

  const [whatsappNumber, setWhatsappNumber] = useState<string>(
    settings.whatsapp_number || '94771234567'
  );
  const [specialNotice, setSpecialNotice] = useState<string>(
    settings.special_notice || ''
  );
  const [musicUrl, setMusicUrl] = useState<string>(
    settings.music_file_url || 'https://cdn.freesound.org/previews/518/518428_6142149-lq.mp3'
  );
  const [currencySymbol, setCurrencySymbol] = useState<string>(
    settings.currency_symbol || '₨'
  );

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Helper to format HH:mm into 12h AM/PM
  const format12h = (timeStr?: string) => {
    if (!timeStr) return '';
    try {
      const [hStr, mStr] = timeStr.split(':');
      const h = parseInt(hStr, 10);
      const ampm = h >= 12 ? 'PM' : 'AM';
      const h12 = h % 12 || 12;
      return `${h12}:${mStr} ${ampm}`;
    } catch {
      return timeStr;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSavedSuccess(false);

    if (!shopName.trim()) {
      setErrorMessage('Shop name is required');
      return;
    }
    if (!weekdaysOpening || !weekdaysClosing) {
      setErrorMessage('Weekday opening and closing times are required');
      return;
    }

    const effectiveSundayOpening = weekendSameHours ? saturdayOpening : sundayOpening;
    const effectiveSundayClosing = weekendSameHours ? saturdayClosing : sundayClosing;

    const scheduleData: ShopSchedule = {
      weekdays_opening: weekdaysOpening,
      weekdays_closing: weekdaysClosing,
      wednesday_status: wednesdayStatus,
      wednesday_opening: wednesdayOpening,
      wednesday_closing: wednesdayClosing,
      wednesday_note: wednesdayNote.trim(),
      weekend_same_hours: weekendSameHours,
      saturday_opening: saturdayOpening,
      saturday_closing: saturdayClosing,
      sunday_opening: effectiveSundayOpening,
      sunday_closing: effectiveSundayClosing,
    };

    setIsSaving(true);
    try {
      await onSaveSettings({
        shop_name: shopName.trim(),
        tagline: tagline.trim(),
        location: location.trim(),
        opening_time: weekdaysOpening,
        closing_time: weekdaysClosing,
        schedule: scheduleData,
        wednesday_status: wednesdayStatus,
        wednesday_opening: wednesdayOpening,
        wednesday_closing: wednesdayClosing,
        wednesday_note: wednesdayNote.trim(),
        weekend_same_hours: weekendSameHours,
        saturday_opening: saturdayOpening,
        saturday_closing: saturdayClosing,
        sunday_opening: effectiveSundayOpening,
        sunday_closing: effectiveSundayClosing,
        whatsapp_number: whatsappNumber.replace(/[^0-9]/g, ''),
        special_notice: specialNotice.trim() || null,
        music_file_url: musicUrl.trim() || null,
        currency_symbol: currencySymbol.trim() || '₨',
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update shop settings');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Alert Notifications */}
      {savedSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-950/70 border border-emerald-800/60 text-emerald-200 text-xs flex items-center gap-2.5 shadow-xl animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <p className="font-bold text-sm text-emerald-100">Settings & Operating Schedule Saved!</p>
            <p className="text-emerald-300">
              The Digital Signage TV and customer WhatsApp order system have updated instantly.
            </p>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-950/70 border border-rose-800/60 text-rose-200 text-xs flex items-center gap-2.5 shadow-xl">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Card 1: Outlet Identity & Location */}
        <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-6 shadow-2xl space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-neutral-800">
            <Store className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-base text-white">Outlet Identity & Branding</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Shop / Brand Name *
              </label>
              <input
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="JJ Mills"
                className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs focus:outline-none focus:border-amber-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Tagline / Slogan
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="Authentic Curry Processing & Spice Blends"
                className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Outlet Physical Address / Location
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Main Street, Pettah, Colombo 11, Sri Lanka"
                  className="w-full pl-9 pr-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Operating Hours & Custom Weekly Schedule */}
        <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-6 shadow-2xl space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-400" />
              <div>
                <h3 className="font-bold text-base text-white">
                  Operating Hours & Weekly Schedule
                </h3>
                <p className="text-xs text-neutral-400">
                  Configure specific opening and closing hours for Weekdays, Wednesday, and Weekends
                </p>
              </div>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-950/60 border border-amber-800/40 text-amber-300 text-[11px] font-semibold">
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              Auto-Synced to TV Display
            </span>
          </div>

          {/* Section 1: Weekdays (Mon, Tue, Thu, Fri) */}
          <div className="p-4 bg-neutral-950/80 rounded-2xl border border-neutral-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
                <h4 className="text-sm font-bold text-white">
                  1. Regular Weekdays (Monday, Tuesday, Thursday, Friday)
                </h4>
              </div>
              <span className="text-[11px] text-neutral-400 font-mono">
                {format12h(weekdaysOpening)} &mdash; {format12h(weekdaysClosing)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1">
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  Weekday Opening Time *
                </label>
                <input
                  type="time"
                  value={weekdaysOpening}
                  onChange={(e) => setWeekdaysOpening(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-neutral-900 border border-neutral-700/80 rounded-xl text-white text-xs font-mono font-bold focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1">
                  <Moon className="w-3.5 h-3.5 text-indigo-400" />
                  Weekday Closing Time *
                </label>
                <input
                  type="time"
                  value={weekdaysClosing}
                  onChange={(e) => setWeekdaysClosing(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-neutral-900 border border-neutral-700/80 rounded-xl text-white text-xs font-mono font-bold focus:outline-none focus:border-amber-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* Section 2: Wednesday Schedule (Mid-Week Special / Closed / Custom) */}
          <div className="p-4 bg-neutral-950/80 rounded-2xl border border-amber-900/40 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                <h4 className="text-sm font-bold text-white">
                  2. Wednesday Schedule (Mid-Week Special Option)
                </h4>
              </div>

              {/* Status Switcher */}
              <div className="flex items-center bg-neutral-900 p-1 rounded-xl border border-neutral-800 gap-1">
                <button
                  type="button"
                  onClick={() => setWednesdayStatus('closed')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                    wednesdayStatus === 'closed'
                      ? 'bg-rose-600 text-white shadow-md'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <Ban className="w-3 h-3" />
                  <span>Closed All Day</span>
                </button>

                <button
                  type="button"
                  onClick={() => setWednesdayStatus('custom')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                    wednesdayStatus === 'custom'
                      ? 'bg-amber-500 text-neutral-950 shadow-md'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <Clock className="w-3 h-3" />
                  <span>Custom Hours / Half Day</span>
                </button>

                <button
                  type="button"
                  onClick={() => setWednesdayStatus('same_as_weekdays')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                    wednesdayStatus === 'same_as_weekdays'
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <Check className="w-3 h-3" />
                  <span>Same as Weekdays</span>
                </button>
              </div>
            </div>

            {/* If Wednesday is Custom Hours */}
            {wednesdayStatus === 'custom' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 animate-in fade-in">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Wednesday Opening Time *
                  </label>
                  <input
                    type="time"
                    value={wednesdayOpening}
                    onChange={(e) => setWednesdayOpening(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-neutral-900 border border-neutral-700/80 rounded-xl text-white text-xs font-mono font-bold focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Wednesday Closing Time *
                  </label>
                  <input
                    type="time"
                    value={wednesdayClosing}
                    onChange={(e) => setWednesdayClosing(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-neutral-900 border border-neutral-700/80 rounded-xl text-white text-xs font-mono font-bold focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>
            )}

            {/* Custom note / reason on display */}
            <div>
              <label className="block text-[11px] font-semibold text-neutral-400 mb-1">
                Wednesday Schedule Note / Reason on Display
              </label>
              <input
                type="text"
                value={wednesdayNote}
                onChange={(e) => setWednesdayNote(e.target.value)}
                placeholder="e.g. Closed on Wednesday for Fresh Milling & Maintenance"
                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-amber-300 text-xs focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Section 3: Weekend Schedule (Saturday & Sunday) */}
          <div className="p-4 bg-neutral-950/80 rounded-2xl border border-neutral-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                <h4 className="text-sm font-bold text-white">
                  3. Weekend Schedule (Saturday & Sunday)
                </h4>
              </div>

              {/* Same hours toggle */}
              <label className="inline-flex items-center gap-2 cursor-pointer bg-neutral-900 px-3 py-1.5 rounded-xl border border-neutral-800">
                <input
                  type="checkbox"
                  checked={weekendSameHours}
                  onChange={(e) => setWeekendSameHours(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-7 h-4 bg-neutral-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-amber-500 relative"></div>
                <span className="text-[11px] font-bold text-neutral-300">
                  Same hours for Sat & Sun
                </span>
              </label>
            </div>

            {weekendSameHours ? (
              /* Synchronized Weekend Hours */
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1">
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    Weekend (Sat & Sun) Opening Time *
                  </label>
                  <input
                    type="time"
                    value={saturdayOpening}
                    onChange={(e) => setSaturdayOpening(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-neutral-900 border border-neutral-700/80 rounded-xl text-white text-xs font-mono font-bold focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1">
                    <Moon className="w-3.5 h-3.5 text-indigo-400" />
                    Weekend (Sat & Sun) Closing Time *
                  </label>
                  <input
                    type="time"
                    value={saturdayClosing}
                    onChange={(e) => setSaturdayClosing(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-neutral-900 border border-neutral-700/80 rounded-xl text-white text-xs font-mono font-bold focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>
            ) : (
              /* Distinct Saturday and Sunday Hours */
              <div className="space-y-3 pt-1">
                {/* Saturday */}
                <div className="p-3 bg-neutral-900/90 rounded-xl border border-neutral-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-amber-300 uppercase tracking-wide">
                      Saturday Hours
                    </span>
                    <span className="text-[10px] text-neutral-400 font-mono">
                      {format12h(saturdayOpening)} &mdash; {format12h(saturdayClosing)}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-neutral-400 mb-1">
                        Saturday Opening Time
                      </label>
                      <input
                        type="time"
                        value={saturdayOpening}
                        onChange={(e) => setSaturdayOpening(e.target.value)}
                        className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700/80 rounded-lg text-white text-xs font-mono font-bold focus:outline-none focus:border-amber-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-neutral-400 mb-1">
                        Saturday Closing Time
                      </label>
                      <input
                        type="time"
                        value={saturdayClosing}
                        onChange={(e) => setSaturdayClosing(e.target.value)}
                        className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700/80 rounded-lg text-white text-xs font-mono font-bold focus:outline-none focus:border-amber-500"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Sunday */}
                <div className="p-3 bg-neutral-900/90 rounded-xl border border-neutral-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-amber-300 uppercase tracking-wide">
                      Sunday Hours
                    </span>
                    <span className="text-[10px] text-neutral-400 font-mono">
                      {format12h(sundayOpening)} &mdash; {format12h(sundayClosing)}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-neutral-400 mb-1">
                        Sunday Opening Time
                      </label>
                      <input
                        type="time"
                        value={sundayOpening}
                        onChange={(e) => setSundayOpening(e.target.value)}
                        className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700/80 rounded-lg text-white text-xs font-mono font-bold focus:outline-none focus:border-amber-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-neutral-400 mb-1">
                        Sunday Closing Time
                      </label>
                      <input
                        type="time"
                        value={sundayClosing}
                        onChange={(e) => setSundayClosing(e.target.value)}
                        className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700/80 rounded-lg text-white text-xs font-mono font-bold focus:outline-none focus:border-amber-500"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Live Schedule Display Preview Card */}
          <div className="p-4 bg-gradient-to-r from-amber-950/40 via-neutral-900 to-neutral-950 rounded-2xl border border-amber-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Live Digital Signage Customer View Preview</span>
              </span>
              <span className="text-[10px] text-neutral-400">Updates on TV screen immediately</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              {/* Mon, Tue, Thu, Fri */}
              <div className="bg-neutral-950/80 p-2.5 rounded-xl border border-neutral-800">
                <span className="text-[10px] font-bold text-neutral-400 block uppercase">
                  Mon, Tue, Thu, Fri
                </span>
                <span className="text-xs font-black text-white font-mono">
                  {format12h(weekdaysOpening)} &mdash; {format12h(weekdaysClosing)}
                </span>
              </div>

              {/* Wednesday */}
              <div className="bg-neutral-950/80 p-2.5 rounded-xl border border-neutral-800">
                <span className="text-[10px] font-bold text-neutral-400 block uppercase">
                  Wednesday
                </span>
                {wednesdayStatus === 'closed' ? (
                  <span className="text-xs font-black text-rose-400 font-mono">
                    ⛔ Closed (Milling Day)
                  </span>
                ) : wednesdayStatus === 'custom' ? (
                  <span className="text-xs font-black text-amber-400 font-mono">
                    {format12h(wednesdayOpening)} &mdash; {format12h(wednesdayClosing)}
                  </span>
                ) : (
                  <span className="text-xs font-black text-white font-mono">
                    {format12h(weekdaysOpening)} &mdash; {format12h(weekdaysClosing)}
                  </span>
                )}
              </div>

              {/* Weekends */}
              <div className="bg-neutral-950/80 p-2.5 rounded-xl border border-neutral-800">
                <span className="text-[10px] font-bold text-neutral-400 block uppercase">
                  Weekends (Sat & Sun)
                </span>
                <span className="text-xs font-black text-amber-300 font-mono">
                  {weekendSameHours
                    ? `${format12h(saturdayOpening)} — ${format12h(saturdayClosing)}`
                    : `Sat: ${format12h(saturdayOpening)}-${format12h(saturdayClosing)} | Sun: ${format12h(sundayOpening)}-${format12h(sundayClosing)}`}
                </span>
              </div>
            </div>
          </div>

          {/* Currency & WhatsApp Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-neutral-800">
            {/* Currency Symbol */}
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Currency Symbol
              </label>
              <div className="relative">
                <Coins className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={currencySymbol}
                  onChange={(e) => setCurrencySymbol(e.target.value)}
                  placeholder="₨"
                  className="w-full pl-9 pr-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>
            </div>

            {/* WhatsApp Number */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                WhatsApp Business Phone Number (Used to generate QR Codes on displays)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="e.g. 94771234567 (Include country code without +)"
                  className="w-full pl-9 pr-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>
              <p className="text-[11px] text-neutral-400 mt-1">
                Customers scanning the TV QR code will be directed to:{' '}
                <code className="text-amber-400">https://wa.me/{whatsappNumber}</code>
              </p>
            </div>
          </div>
        </div>

        {/* Card 3: Notice Banner & Background Music */}
        <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-6 shadow-2xl space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-neutral-800">
            <MessageSquare className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-base text-white">
              Special Display Notice & Background Ambient Audio
            </h3>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Special Display Notice Banner (Marquee on Bottom of TV)
            </label>
            <textarea
              rows={2}
              value={specialNotice}
              onChange={(e) => setSpecialNotice(e.target.value)}
              placeholder="e.g. ✨ Freshly milled batches available every morning from 9:30 AM! Bulk wholesale packaging available."
              className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Background Pipe Music Audio URL (Phase 2 Audio Stream)
            </label>
            <div className="relative">
              <Music className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={musicUrl}
                onChange={(e) => setMusicUrl(e.target.value)}
                placeholder="https://..."
                className="w-full pl-9 pr-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs focus:outline-none focus:border-amber-500 font-mono truncate"
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-neutral-950 font-bold text-sm rounded-xl shadow-xl shadow-amber-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving Settings & Schedule...' : 'Save All Settings & Operating Schedule'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

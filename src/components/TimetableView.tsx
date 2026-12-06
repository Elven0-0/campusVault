import React, { useMemo, useState } from 'react';
import { CalendarClock, MapPin, BookOpen, ExternalLink, Clock } from 'lucide-react';
import { TIMETABLE_DAYS, TIMETABLE_SECTION, TIMETABLE_SLOTS } from '../data/timetable';
import { TimetableSlot } from '../types';

interface TimetableViewProps {
  onSelectSubject: (subjectCode: string) => void;
}

function getCurrentDayName(): TimetableSlot['day'] {
  const map: Record<number, TimetableSlot['day']> = {
    1: 'Monday',
    2: 'Tuesday',
    3: 'Wednesday',
    4: 'Thursday',
    5: 'Friday',
  };
  return map[new Date().getDay()] || 'Monday';
}

function isSlotOngoing(slot: TimetableSlot): boolean {
  const now = new Date();
  const today = getCurrentDayName();
  if (now.getDay() === 0 || now.getDay() === 6 || slot.day !== today) return false;
  const mins = now.getHours() * 60 + now.getMinutes();
  const [sh, sm] = slot.startTime.split(':').map(Number);
  const [eh, em] = slot.endTime.split(':').map(Number);
  return mins >= sh * 60 + sm && mins <= eh * 60 + em;
}

export const TimetableView: React.FC<TimetableViewProps> = ({ onSelectSubject }) => {
  const todayName = useMemo(() => getCurrentDayName(), []);
  const [selectedDay, setSelectedDay] = useState<TimetableSlot['day'] | 'All'>(todayName);

  const visibleDays = selectedDay === 'All' ? TIMETABLE_DAYS : [selectedDay];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <CalendarClock className="w-6 h-6 text-indigo-500" />
            Class Timetable — {TIMETABLE_SECTION}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Click any class slot to jump directly to its CampusVault question papers, lab manuals, and syllabus.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setSelectedDay('All')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              selectedDay === 'All'
                ? 'bg-indigo-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            All Days
          </button>
          {TIMETABLE_DAYS.map((day) => (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                selectedDay === day
                  ? 'bg-indigo-600 text-white'
                  : day === todayName
                  ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {day.slice(0, 3)}
              {day === todayName ? ' • Today' : ''}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-5">
        {visibleDays.map((day) => {
          const slots = TIMETABLE_SLOTS.filter((s) => s.day === day);
          const isToday = day === todayName;
          return (
            <div
              key={day}
              className={`rounded-2xl p-5 glass-card ${isToday ? 'ring-2 ring-indigo-500/40' : ''}`}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  {day}
                  {isToday && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                      Current Day
                    </span>
                  )}
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">{slots.length} sessions</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                {slots.map((slot) => {
                  const ongoing = isSlotOngoing(slot);
                  return (
                    <button
                      key={slot.id}
                      onClick={() => onSelectSubject(slot.subjectCode)}
                      className={`text-left p-4 rounded-xl border transition-all hover:-translate-y-0.5 hover:shadow-lg ${
                        ongoing
                          ? 'bg-indigo-600/10 border-indigo-500 shadow-indigo-500/10'
                          : 'bg-slate-50/80 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:border-indigo-500/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                          <Clock className="w-3.5 h-3.5" />
                          {slot.startTime} – {slot.endTime}
                        </span>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          slot.type === 'Lab'
                            ? 'bg-violet-500/15 text-violet-600 dark:text-violet-300'
                            : slot.type === 'Tutorial'
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
                            : 'bg-blue-500/15 text-blue-600 dark:text-blue-300'
                        }`}>
                          {ongoing ? 'LIVE NOW' : slot.type}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        {slot.subjectName}
                      </p>
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                        {slot.subjectCode}
                      </p>
                      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-200/70 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" /> {slot.room}
                        </span>
                        <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-medium">
                          <BookOpen className="w-3.5 h-3.5" /> Resources <ExternalLink className="w-3 h-3" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

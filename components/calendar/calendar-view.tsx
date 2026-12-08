'use client';
import { useMemo } from 'react';
import { format, addDays, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, parseISO } from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useBookingStore } from '@/stores/booking-store';
import type { Appointment } from '@/types';
import { cn } from '@/lib/utils';

interface Props {
  appointments: Appointment[];
  onAppointmentClick: (apt: Appointment) => void;
  onEmptySlotClick: (date: string, time: string) => void;
}

export function CalendarView({ appointments, onAppointmentClick, onEmptySlotClick }: Props) {
  const { selectedDate, setSelectedDate, viewMode } = useBookingStore();
  const currentDate = parseISO(selectedDate);

  // Navigatsiya funksiyalari
  const prev = () => {
    const step = viewMode === 'day' ? 1 : viewMode === 'week' ? 7 : 30;
    setSelectedDate(format(addDays(currentDate, -step), 'yyyy-MM-dd'));
  };
  
  const next = () => {
    const step = viewMode === 'day' ? 1 : viewMode === 'week' ? 7 : 30;
    setSelectedDate(format(addDays(currentDate, step), 'yyyy-MM-dd'));
  };
  
  const today = () => setSelectedDate(format(new Date(), 'yyyy-MM-dd'));

  // Ko'rinish uchun kunlar ro'yxatini olish
  const days = useMemo(() => {
    if (viewMode === 'day') return [currentDate];
    if (viewMode === 'week') {
      const start = startOfWeek(currentDate, { weekStartsOn: 1 });
      const end = endOfWeek(currentDate, { weekStartsOn: 1 });
      return eachDayOfInterval({ start, end });
    }
    // Month: 30 kun
    const start = startOfWeek(currentDate, { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end: addDays(start, 34) });
  }, [currentDate, viewMode]);

  // Vaqt slots (09:00 - 18:00)
  const timeSlots = Array.from({ length: 10 }, (_, i) => `${String(9 + i).padStart(2, '0')}:00`);

  // Appointment'ni vaqt va kunga joylashtirish
  function getAppointmentsFor(day: Date, time: string) {
    return appointments.filter((a) => {
      const aptDate = parseISO(a.startAt);
      return isSameDay(aptDate, day) && format(aptDate, 'HH:00') === time;
    });
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={prev}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" onClick={today}>Bugun</Button>
          <Button variant="outline" size="icon" onClick={next}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <div className="ml-2 font-semibold text-lg">
            {format(currentDate, 'd MMMM yyyy')}
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-lg border p-1">
          {(['day', 'week', 'month'] as const).map((v) => (
            <button
              key={v}
              onClick={() => useBookingStore.setState({ viewMode: v })}
              className={cn(
                'px-3 py-1.5 text-sm rounded-md capitalize transition',
                viewMode === v ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary'
              )}
            >
              {v === 'day' ? 'Kun' : v === 'week' ? 'Hafta' : 'Oy'}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="grid" style={{ gridTemplateColumns: `80px repeat(${days.length}, minmax(120px, 1fr))` }}>
          {/* Header - Days */}
          <div className="bg-secondary/50 border-b border-r p-3 text-xs font-semibold text-muted-foreground">
            Vaqt
          </div>
          {days.map((day) => (
            <div
              key={day.toISOString()}
              className={cn(
                'bg-secondary/50 border-b border-r p-3 text-center',
                isSameDay(day, new Date()) && 'bg-primary/10'
              )}
            >
              <div className="text-xs text-muted-foreground uppercase">
                {format(day, 'EEE')}
              </div>
              <div className={cn(
                'text-lg font-semibold',
                isSameDay(day, new Date()) && 'text-primary'
              )}>
                {format(day, 'd')}
              </div>
            </div>
          ))}

          {/* Time Slots */}
          {timeSlots.map((time) => (
            <>
              <div key={time} className="border-b border-r p-2 text-xs text-muted-foreground text-right">
                {time}
              </div>
              {days.map((day) => {
                const apts = getAppointmentsFor(day, time);
                return (
                  <div
                    key={`${day.toISOString()}-${time}`}
                    onClick={() => onEmptySlotClick(format(day, 'yyyy-MM-dd'), time)}
                    className="border-b border-r min-h-[60px] p-1 hover:bg-secondary/30 cursor-pointer transition-colors"
                  >
                    {apts.map((apt) => (
                      <button
                        key={apt.id}
                        onClick={(e) => { e.stopPropagation(); onAppointmentClick(apt); }}
                        className={cn(
                          'w-full text-left text-xs rounded p-1.5 mb-1 text-white font-medium',
                          apt.status === 'confirmed' && 'bg-indigo-500',
                          apt.status === 'completed' && 'bg-emerald-500',
                          apt.status === 'cancelled' && 'bg-red-500',
                          apt.status === 'pending' && 'bg-amber-500'
                        )}
                      >
                        <div className="truncate">{apt.appointmentNumber}</div>
                      </button>
                    ))}
                  </div>
                );
              })}
            </>
          ))}
        </div>
      </div>
    </div>
  );
}

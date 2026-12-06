import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import {
  AttendanceConfig,
  WorkShift,
  ShiftPattern,
  SavedSchedulePattern,
  ShiftGroup,
} from '../../types';
import { saveAttendanceConfig } from '../../services/attendance-config-service';
import { PageHeaderTitle, HideBottomNav } from '../../context/mobile-nav-context';
import { useScrollToTop } from '../../components/layout/scroll-to-top';
import {
  DAYS_OF_WEEK,
  getDayScheduleConfig,
  SectionPengaturanNonShift,
} from './section-pengaturan-nonshift';
import { SectionPengaturanShift } from './section-pengaturan-shift';

interface Props {
  activeConfig: AttendanceConfig | null;
  availableShifts: WorkShift[];
  onBack?: () => void;
}

export function JadwalPengaturan({ activeConfig, availableShifts, onBack }: Props) {
  useScrollToTop();
  const navigate = useNavigate();
  const [toastNotification, setToastNotification] = useState<{
    text: string;
    type: 'success' | 'info';
  } | null>(null);

  const employees =
    useLiveQuery(async () => {
      try {
        return await db.employees.toArray();
      } catch {
        return [];
      }
    }) || [];

  const departments =
    useLiveQuery(async () => {
      try {
        return await db.departments.toArray();
      } catch {
        return [];
      }
    }) || [];

  const handleSaveConfig = async (newCfg: AttendanceConfig) => {
    await saveAttendanceConfig(newCfg);
  };

  const handleToggleDayActive = async (dayKey: string) => {
    if (!activeConfig) return;
    const currentSchedules = { ...activeConfig.normalDailySchedules };

    DAYS_OF_WEEK.forEach((d) => {
      if (!currentSchedules[d.key]) {
        currentSchedules[d.key] = getDayScheduleConfig(activeConfig, d.key);
      }
    });

    const targetDay = currentSchedules[dayKey];
    currentSchedules[dayKey] = {
      ...targetDay,
      active: !targetDay.active,
    };

    const activeDaysCount = DAYS_OF_WEEK.filter((d) => currentSchedules[d.key]?.active).length;

    await handleSaveConfig({
      ...activeConfig,
      normalWorkDays: activeDaysCount,
      normalDailySchedules: currentSchedules,
    });
  };

  const handleUpdateDayTime = async (
    dayKey: string,
    field: 'startTime' | 'endTime' | 'breakStartTime' | 'breakEndTime',
    value: string
  ) => {
    if (!activeConfig) return;
    const currentSchedules = { ...activeConfig.normalDailySchedules };

    DAYS_OF_WEEK.forEach((d) => {
      if (!currentSchedules[d.key]) {
        currentSchedules[d.key] = getDayScheduleConfig(activeConfig, d.key);
      }
    });

    currentSchedules[dayKey] = {
      ...currentSchedules[dayKey],
      [field]: value,
    };

    await handleSaveConfig({
      ...activeConfig,
      normalDailySchedules: currentSchedules,
    });
  };

  const nonOffShifts = (activeConfig?.shifts || availableShifts).filter(
    (s) =>
      !s.isOff &&
      s.code?.toUpperCase() !== 'OFF' &&
      s.id !== 'shift-off' &&
      !s.name?.toLowerCase().includes('libur')
  );

  const systemType = activeConfig?.systemType || 'normal';
  const showNormalHours = systemType === 'normal';
  const showShiftSettings = systemType === 'shift' || systemType === 'mixed';
  const savedPatternsList = activeConfig?.savedSchedulePatterns || [];

  return (
    <div className="w-full flex-1 flex flex-col space-y-6">
      <HideBottomNav />
      <PageHeaderTitle
        title="Pengaturan Jadwal"
        subtitle="Konfigurasi Jam Kerja & Shift"
        onBack={onBack}
        hideHamburger={true}
      />

      <SectionPengaturanNonShift
        activeConfig={activeConfig}
        systemType={systemType}
        showNormalHours={showNormalHours}
        onSaveConfig={handleSaveConfig}
        onToggleDayActive={handleToggleDayActive}
        onUpdateDayTime={handleUpdateDayTime}
      />

      {showShiftSettings && (
        <SectionPengaturanShift
          activeConfig={activeConfig}
          availableShifts={availableShifts}
          nonOffShifts={nonOffShifts}
          employees={employees}
          departments={departments}
          savedPatternsList={savedPatternsList}
          toastNotification={toastNotification}
          onDismissToast={() => setToastNotification(null)}
          onOpenShiftModal={(shift?: WorkShift) =>
            navigate(shift ? `/jadwal/shift/${shift.id}/edit` : '/jadwal/shift/baru', {
              state: { backTo: '/jadwal?tab=pengaturan' },
            })
          }
          onViewShift={(shift: WorkShift) =>
            navigate(`/jadwal/shift/${shift.id}`, {
              state: { backTo: '/jadwal?tab=pengaturan' },
            })
          }
          onOpenPatternModal={(pattern?: ShiftPattern) =>
            navigate(
              pattern
                ? `/jadwal/pola-rotasi/${pattern.id}/edit`
                : '/jadwal/pola-rotasi/baru',
              { state: { backTo: '/jadwal?tab=pengaturan' } }
            )
          }
          onViewPattern={(pattern: ShiftPattern) =>
            navigate(`/jadwal/pola-rotasi/${pattern.id}`, {
              state: { backTo: '/jadwal?tab=pengaturan' },
            })
          }
          onOpenCreateMasterGroup={() =>
            navigate('/jadwal/grup/baru', {
              state: { backTo: '/jadwal?tab=pengaturan' },
            })
          }
          onViewGroup={(group: ShiftGroup) =>
            navigate(`/jadwal/grup/${group.id}`, {
              state: { backTo: '/jadwal?tab=pengaturan' },
            })
          }
          onOpenCreateSchedulePattern={() =>
            navigate('/jadwal/pola-kerja/baru', {
              state: { backTo: '/jadwal?tab=pengaturan' },
            })
          }
          onViewSavedPattern={(saved: SavedSchedulePattern) =>
            navigate(`/jadwal/pola-kerja/${saved.id}`, {
              state: { backTo: '/jadwal?tab=pengaturan' },
            })
          }
        />
      )}
    </div>
  );
}

import { useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'

import VolunteerScheduleAgendaPanel from '../../components/history/ui/volunteer-schedule/VolunteerScheduleAgendaPanel'
import VolunteerScheduleDayGrid from '../../components/history/ui/volunteer-schedule/VolunteerScheduleDayGrid'
import VolunteerScheduleDetailModal from '../../components/history/ui/volunteer-schedule/VolunteerScheduleDetailModal'
import VolunteerScheduleHead from '../../components/history/ui/volunteer-schedule/VolunteerScheduleHead'
import VolunteerScheduleLegend from '../../components/history/ui/volunteer-schedule/VolunteerScheduleLegend'
import VolunteerScheduleMonthGrid from '../../components/history/ui/volunteer-schedule/VolunteerScheduleMonthGrid'
import VolunteerScheduleReminderModal from '../../components/history/ui/volunteer-schedule/VolunteerScheduleReminderModal'
import VolunteerScheduleToastStack from '../../components/history/ui/volunteer-schedule/VolunteerScheduleToastStack'
import VolunteerScheduleToolbar from '../../components/history/ui/volunteer-schedule/VolunteerScheduleToolbar'
import VolunteerScheduleWeekGrid from '../../components/history/ui/volunteer-schedule/VolunteerScheduleWeekGrid'
import VolunteerScheduleYearGrid from '../../components/history/ui/volunteer-schedule/VolunteerScheduleYearGrid'
import { addDays, fd, iso, parseYmd, weekStart } from './utils/scheduleDateUtils'
import { scheduleMissionHref } from './utils/scheduleNavigate'
import { isCampaignScheduleUi } from './utils/scheduleLabels'
import { useVolunteerSchedule } from './hooks/useVolunteerSchedule'
import './styles/volunteerSchedule.css'

export default function VolunteerScheduleView() {
  const vm = useVolunteerSchedule()
  const navigate = useNavigate()

  const onAgendaOpen = useCallback(
    (event) => {
      const ui = String(event.uiType || '').toUpperCase()
      if (isCampaignScheduleUi(event.uiType) || (ui === 'VERIFY' && event.yeuCauId)) {
        scheduleMissionHref(event, navigate)
        return
      }
      vm.setDetailEvent(event)
    },
    [navigate, vm.setDetailEvent],
  )

  const meta = useMemo(() => {
    const c = parseYmd(vm.cursor)
    if (vm.view === 'month') {
      const vCount = vm.verificationOpenCount ?? 0
      return {
        title: `Tháng ${String(c.getMonth() + 1).padStart(2, '0')}, ${c.getFullYear()}`,
        subtitle:
          `Xác minh yêu cầu (${vCount}), chiến dịch tham gia / điều phối, báo cáo và nhắc hẹn trong tháng`,
      }
    }
    if (vm.view === 'week') {
      const s = weekStart(c)
      const e = addDays(s, 7)
      return {
        title: `Tuần ${fd(s)} — ${fd(addDays(e, -1))}`,
        subtitle: 'Xem chi tiết từng ngày trong tuần',
      }
    }
    if (vm.view === 'day') {
      return {
        title: c.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' }),
        subtitle: 'Xem chi tiết từng mốc trong ngày',
      }
    }
    return {
      title: `Năm ${c.getFullYear()}`,
      subtitle: 'Tổng quan một năm: mùa cao điểm và chiến dịch đã qua',
    }
  }, [vm.view, vm.cursor])

  const onPickMonth = (y, m) => {
    vm.setCursor(iso(new Date(y, m, 1)))
    vm.setView('month')
  }

  return (
    <div className="volunteer-schedule-root">
      <div className="vsc-main">
        {vm.loading ? <div className="vsc-loading">Đang tải lịch phân công...</div> : null}
        {vm.error ? <div className="vdb-error">{vm.error}</div> : null}
        <VolunteerScheduleHead onOpenReminder={() => vm.setReminderOpen(true)} />
        <section className="vsc-layout">
          <div>
            <article className="vsc-panel">
              <VolunteerScheduleToolbar
                calendarTitle={meta.title}
                calendarSubtitle={meta.subtitle}
                view={vm.view}
                onViewChange={vm.setView}
                onPrev={() => vm.movePeriod(-1)}
                onNext={() => vm.movePeriod(1)}
                onToday={vm.goToday}
                typeFilter={vm.typeFilter}
                onTypeFilter={vm.setTypeFilter}
                statusFilter={vm.statusFilter}
                onStatusFilter={vm.setStatusFilter}
                searchInput={vm.searchInput}
                onSearchInput={vm.setSearchInput}
                verificationOpenCount={vm.verificationOpenCount}
              />
              <VolunteerScheduleLegend />
              <div className="vsc-cal-scroll">
                {vm.view === 'month' ? (
                  <VolunteerScheduleMonthGrid
                    cursor={vm.cursor}
                    selectedDate={vm.selectedDate}
                    eventsOnDay={vm.eventsOnDay}
                    onSelectDate={vm.selectDate}
                    onOpenEvent={vm.setDetailEvent}
                  />
                ) : null}
                {vm.view === 'week' ? (
                  <VolunteerScheduleWeekGrid
                    cursor={vm.cursor}
                    eventsInRange={vm.eventsInRange}
                    onSelectDate={vm.selectDate}
                    onOpenEvent={vm.setDetailEvent}
                  />
                ) : null}
                {vm.view === 'day' ? (
                  <VolunteerScheduleDayGrid cursor={vm.cursor} eventsInRange={vm.eventsInRange} onOpenEvent={vm.setDetailEvent} />
                ) : null}
                {vm.view === 'year' ? (
                  <VolunteerScheduleYearGrid
                    cursor={vm.cursor}
                    filtered={vm.filtered}
                    eventsOnDay={vm.eventsOnDay}
                    onPickMonth={onPickMonth}
                  />
                ) : null}
              </div>
            </article>
          </div>
          <VolunteerScheduleAgendaPanel
            selectedDate={vm.selectedDate}
            dayEvents={vm.eventsOnDay(parseYmd(vm.selectedDate))}
            onOpenEvent={onAgendaOpen}
          />
        </section>
      </div>

      {vm.detailEvent ? (
        <VolunteerScheduleDetailModal
          event={vm.detailEvent}
          onClose={() => vm.setDetailEvent(null)}
          onStart={vm.startTask}
          onSubmit={vm.submitTask}
          busy={vm.taskBusy}
        />
      ) : null}

      <VolunteerScheduleReminderModal
        open={vm.reminderOpen}
        onClose={() => vm.setReminderOpen(false)}
        onSave={vm.saveReminder}
        onToast={vm.toast}
      />

      <VolunteerScheduleToastStack items={vm.toasts} />
    </div>
  )
}

// Dates and start times offered for a trial: fitness hours on business days (closed Thursdays and public holidays).
import { scheduleBlocks } from "@/components/ScheduleBoard";
import { gymConfig } from "./gymConfig";

const WEEKDAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;
const TRIAL_HOURS = 1; // a trial takes 30 to 60 minutes
const NOTICE_HOURS = 1; // same-day trials need time for staff to reply

export type TrialDay = { year: number; month: number; date: number; weekday: number; times: string[] };

const nthMonday = (year: number, month: number, nth: number) => 1 + ((8 - new Date(Date.UTC(year, month - 1, 1)).getUTCDay()) % 7) + (nth - 1) * 7;
// Standard approximation for the equinoxes, valid 1980-2099.
const equinox = (year: number, base: number) => Math.floor(base + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));

function holidays(year: number) {
  const respect = nthMonday(year, 9, 3);
  const autumn = equinox(year, 23.2488);
  const days = new Set([
    "1-1", `1-${nthMonday(year, 1, 2)}`, "2-11", "2-23", `3-${equinox(year, 20.8431)}`, "4-29", "5-3", "5-4", "5-5",
    `7-${nthMonday(year, 7, 3)}`, "8-11", `9-${respect}`, `9-${autumn}`, `10-${nthMonday(year, 10, 2)}`, "11-3", "11-23",
  ]);
  if (autumn - respect === 2) days.add(`9-${respect + 1}`);
  // A holiday on a Sunday moves to the next day that is not already a holiday.
  for (const key of [...days]) {
    const [month, date] = key.split("-").map(Number);
    const day = new Date(Date.UTC(year, month - 1, date));
    if (day.getUTCDay() !== 0) continue;
    do day.setUTCDate(day.getUTCDate() + 1); while (days.has(`${day.getUTCMonth() + 1}-${day.getUTCDate()}`));
    days.add(`${day.getUTCMonth() + 1}-${day.getUTCDate()}`);
  }
  return days;
}

/** The next `count` days with at least one free-to-request start time, in Japan time. */
export function upcomingTrialDays(count: number, now = new Date()): TrialDay[] {
  const japan = new Date(now.getTime() + 9 * 3600_000); // read with getUTC*
  const earliest = japan.getUTCHours() + japan.getUTCMinutes() / 60 + NOTICE_HOURS;
  const result: TrialDay[] = [];
  for (let offset = 0; offset < 60 && result.length < count; offset++) {
    const day = new Date(Date.UTC(japan.getUTCFullYear(), japan.getUTCMonth(), japan.getUTCDate() + offset));
    const [year, month, date, weekday] = [day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), day.getUTCDay()];
    if (holidays(year).has(`${month}-${date}`) || gymConfig.trialLesson.closedDates.includes(day.toISOString().slice(0, 10))) continue;
    const times: string[] = [];
    for (const block of scheduleBlocks[WEEKDAYS[weekday]]) {
      if (block.color !== "fitness") continue;
      for (let hour = block.start; hour + TRIAL_HOURS <= block.end; hour++) {
        if (offset > 0 || hour >= earliest) times.push(`${Math.floor(hour)}:${hour % 1 ? "30" : "00"}`);
      }
    }
    if (times.length) result.push({ year, month, date, weekday, times });
  }
  return result;
}

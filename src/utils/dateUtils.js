
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import { addDays, subMilliseconds } from "date-fns";

export const getTodayDate = (timeZone) => {
  return formatInTimeZone(new Date(), timeZone, "yyyy-MM-dd");
};

export const getUtcRange = (startDate, endDate, timeZone) => {
  const startOfDay = fromZonedTime(
    `${startDate}T00:00:00`,
    timeZone
  );

  const nextDay = formatInTimeZone(
    addDays(new Date(`${endDate}T00:00:00Z`), 1),
    "UTC",
    "yyyy-MM-dd"
  );

  const endOfDay = fromZonedTime(
    `${nextDay}T00:00:00`,
    timeZone
  );

  return {
    fromUtc: startOfDay.getTime(),
    toUtc: subMilliseconds(endOfDay, 1).getTime(),
  };
};

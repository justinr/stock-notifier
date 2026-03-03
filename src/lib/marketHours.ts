import { toZonedTime } from "date-fns-tz";

const NYSE_ZONE = "America/New_York";
const MARKET_OPEN_MINUTES = 9 * 60 + 30;
const MARKET_CLOSE_MINUTES = 16 * 60;

export function isMarketOpen(): boolean {
  const nowET = toZonedTime(new Date(), NYSE_ZONE);
  const day = nowET.getDay();
  const mins = nowET.getHours() * 60 + nowET.getMinutes();
  if (day === 0 || day === 6) return false;
  return mins >= MARKET_OPEN_MINUTES && mins < MARKET_CLOSE_MINUTES;
}

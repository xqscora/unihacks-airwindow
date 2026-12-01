function valueAcrossWindow(hours, startMinute, duration) {
  const byLocalHour = new Map();
  for (const item of hours) {
    const match = /T(\d{2}):/.exec(item.time || "");
    if (!match) continue;
    const hour = Number(match[1]);
    const entries = byLocalHour.get(hour) || [];
    entries.push(item);
    byLocalHour.set(hour, entries);
  }

  let weighted = 0;
  let covered = 0;
  let highestAqi = null;
  for (let minute = startMinute; minute < startMinute + duration; minute += 15) {
    const matches = byLocalHour.get(Math.floor(minute / 60));
    if (!matches || matches.length !== 1 || !Number.isFinite(matches[0].pm25)) return null;
    const item = matches[0];
    const segment = Math.min(15, startMinute + duration - minute);
    weighted += item.pm25 * segment;
    covered += segment;
    if (Number.isFinite(item.aqi)) highestAqi = highestAqi === null ? item.aqi : Math.max(highestAqi, item.aqi);
  }
  return { meanPm25: weighted / covered, highestAqi, proxy: weighted };
}

function findBestWindow(hours, start, end, duration) {
  const candidates = [];
  for (let minute = start; minute + duration <= end; minute += 15) {
    const metric = valueAcrossWindow(hours, minute, duration);
    if (metric) candidates.push({ start: minute, ...metric });
  }
  candidates.sort((a, b) => a.meanPm25 - b.meanPm25 || a.start - b.start);
  return candidates[0] || null;
}

const AirWindowModel = { valueAcrossWindow, findBestWindow };
if (typeof module !== "undefined" && module.exports) module.exports = AirWindowModel;
if (typeof window !== "undefined") window.AirWindowModel = AirWindowModel;

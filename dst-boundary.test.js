const assert = require("node:assert/strict");
const { valueAcrossWindow, findBestWindow } = require("./model.js");

const springForward = [
  { time: "2026-03-08T00:00", pm25: 30, aqi: 80 },
  { time: "2026-03-08T01:00", pm25: 20, aqi: 60 },
  { time: "2026-03-08T03:00", pm25: 10, aqi: 40 },
  { time: "2026-03-08T04:00", pm25: 5, aqi: 20 }
];

const fallBack = [
  { time: "2026-11-01T00:00", pm25: 30, aqi: 80 },
  { time: "2026-11-01T01:00", pm25: 25, aqi: 70 },
  { time: "2026-11-01T01:00", pm25: 20, aqi: 60 },
  { time: "2026-11-01T02:00", pm25: 4, aqi: 20 },
  { time: "2026-11-01T03:00", pm25: 8, aqi: 30 }
];

assert.equal(valueAcrossWindow(springForward, 90, 60), null, "a window crossing the skipped local hour must not be scored");
assert.equal(valueAcrossWindow(springForward, 210, 60).meanPm25, 7.5, "post-transition hours must map by their local clock labels");
assert.equal(valueAcrossWindow(fallBack, 30, 60), null, "a window crossing a repeated local hour must be treated as ambiguous");
assert.equal(valueAcrossWindow(fallBack, 120, 30).meanPm25, 4, "hours after the repeated hour must retain their clock-time mapping");
assert.equal(findBestWindow(fallBack, 0, 240, 30).start, 120, "ambiguous hours must not win the schedule ranking");

console.log("DST boundary checks: PASS");

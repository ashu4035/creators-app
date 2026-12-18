export function slots(schedule, bookings) {
  const [gap, notice, days] = schedule.rules.map(parseFloat);
  if (
    ![gap, notice, days].every(Number.isFinite) ||
    days < 1 ||
    days > 90 ||
    notice < 0 ||
    gap < 0
  )
    throw Error("rules");
  const now = Date.now(),
    result = [];
  const formatter = new Intl.DateTimeFormat("sv-SE", {
    timeZone: schedule.zone.split(" ")[0],
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const active = bookings.filter(
    (b) =>
      ["accepted", "pending"].includes(b.status) && b.end > now - gap * 60000,
  );
  for (
    let start = Math.ceil((now + notice * 3600000) / 1800000) * 1800000;
    start < now + days * 86400000;
    start += 1800000
  ) {
    const [date, time] = formatter.format(start).split(" ");
    const local = Date.parse(date + "T00:00Z"),
      hour = Number(time.slice(0, 2)) + Number(time.slice(3)) / 60;
    if (
      !schedule.hours[(new Date(local).getUTCDay() + 6) % 7].some(
        ([a, b]) => hour >= a && hour + 0.5 <= b,
      )
    )
      continue;
    if (schedule.blocks.some((b) => local >= b.start && local <= b.end))
      continue;
    if (
      active.some(
        (b) =>
          start < b.end + gap * 60000 &&
          start + 1800000 + gap * 60000 > b.start,
      )
    )
      continue;
    result.push(start);
  }
  return result;
}

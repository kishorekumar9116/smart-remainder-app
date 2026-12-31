const FULL_WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function getTodayInfo(date = new Date()) {
  const weekday = FULL_WEEKDAYS[date.getDay()];
  const month = SHORT_MONTHS[date.getMonth()];
  const dayOfMonth = date.getDate();
  const year = date.getFullYear();

  return {
    weekday,
    formattedDate: `${weekday}, ${month} ${dayOfMonth}, ${year}`,
    currentMinutes: date.getHours() * 60 + date.getMinutes(),
  };
}

export function timeStringToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') {
    return 0;
  }
  const [hoursPart, minutesPart] = timeStr.split(':');
  const hours = Number.parseInt(hoursPart, 10) || 0;
  const minutes = Number.parseInt(minutesPart, 10) || 0;
  return hours * 60 + minutes;
}

export function formatTime12Hour(timeStr) {
  const totalMinutes = timeStringToMinutes(timeStr);
  const hours24 = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const paddedHours = String(hours12).padStart(2, '0');
  const paddedMinutes = String(minutes).padStart(2, '0');
  return `${paddedHours}:${paddedMinutes} ${period}`;
}

export function timeStringToDate(timeStr) {
  const date = new Date();
  const totalMinutes = timeStringToMinutes(timeStr);
  date.setHours(Math.floor(totalMinutes / 60), totalMinutes % 60, 0, 0);
  return date;
}

export function dateToTimeString(date) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function sortClassesByTime(classes) {
  return [...classes].sort(
    (a, b) => timeStringToMinutes(a.startTime) - timeStringToMinutes(b.startTime)
  );
}

export function getNextUpcomingClass(classes, now = new Date()) {
  const { weekday, currentMinutes } = getTodayInfo(now);
  const todayClasses = sortClassesByTime(
    classes.filter((item) => item.day === weekday)
  );

  return (
    todayClasses.find(
      (item) => timeStringToMinutes(item.startTime) >= currentMinutes
    ) || null
  );
}

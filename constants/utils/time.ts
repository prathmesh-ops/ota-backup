//@ts-ignore
export default function checkAndConvertTime(totalSeconds: any) {
  const hasHours = Number(totalSeconds) >= 3600;
  const hasMinutes = Number(totalSeconds) >= 60;

  const hours = Math.floor(Number(totalSeconds) / 3600).toFixed(0);
  const minutes = Math.floor((Number(totalSeconds) % 3600) / 60).toFixed(0);
  const seconds = (Number(totalSeconds) % 60).toFixed(0);
  if (hasHours) {
    return `${hours} hr ${minutes} min`;
  } else if (hasMinutes) {
    return ` ${minutes} min`;
  } else {
    return ` ${seconds ?seconds : 0} sec`;
  }
}

export const formatMinutesToHoursAndMinutes = (totalMinutes: number): string => {
  if (typeof totalMinutes !== 'number' || totalMinutes < 0) return '0m';
  
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0 && minutes === 0) return '0m';
  
  let result = '';
  if (hours > 0) {
    result += `${hours}h`;
  }
  if (minutes > 0) {
    if (result) result += ' ';
    result += `${minutes}m`;
  }
  return result;
};

export const parseTimeInputToMinutes = (timeString: string): number => {
  if (!timeString) return 0;
  
  let totalMinutes = 0;

  const hoursMatch = timeString.match(/(\d*\.?\d+)\s*h/i);
  if (hoursMatch) {
    totalMinutes += parseFloat(hoursMatch[1]) * 60;
  }

  const minutesMatch = timeString.match(/(\d*\.?\d+)\s*m/i);
  if (minutesMatch) {
    totalMinutes += parseFloat(minutesMatch[1]);
  }

  // If no units are found and it's just a number, assume minutes
  if (!hoursMatch && !minutesMatch && /^\d*\.?\d+$/.test(timeString.trim())) {
    totalMinutes += parseFloat(timeString.trim());
  }
  
  return Math.round(totalMinutes);
};

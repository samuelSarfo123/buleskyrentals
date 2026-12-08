export function calculateNights(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0;
  const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function formatDateRangeText(checkIn, checkOut) {
  if (checkIn && checkOut) {
    return `${checkIn.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    })} – ${checkOut.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    })}`;
  }
  if (checkIn) {
    return `Selected check-in: ${checkIn.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    })}`;
  }
  return "Add your travel dates for exact pricing";
}
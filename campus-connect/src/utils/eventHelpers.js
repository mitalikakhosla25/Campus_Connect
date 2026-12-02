export const CATEGORIES = ['All', 'Tech', 'Cultural', 'Sports'];

export const CATEGORY_META = {
  Tech: {
    badgeClass: 'cat-tech',
    accentClass: 'accent-tech',
    barColor: '#4f46e5',
  },
  Cultural: {
    badgeClass: 'cat-cultural',
    accentClass: 'accent-cultural',
    barColor: '#ec4899',
  },
  Sports: {
    badgeClass: 'cat-sports',
    accentClass: 'accent-sports',
    barColor: '#10b981',
  },
};

export function getCategoryMeta(category) {
  return CATEGORY_META[category] || CATEGORY_META.Tech;
}

export function getDateParts(dateStr) {
  if (!dateStr) return { month: 'TBD', day: '--', full: 'Date TBA' };
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { month: 'TBD', day: '--', full: dateStr };
  }
  return {
    month: parsed.toLocaleString('en-US', { month: 'short' }).toUpperCase(),
    day: String(parsed.getDate()).padStart(2, '0'),
    full: parsed.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
  };
}

export function getSeatMetrics(event, localRegisteredOffset = 0) {
  const totalSeats = Math.max(1, Number(event?.seats) || 0);
  const taken = Math.min(
    totalSeats,
    Math.max(0, (Number(event?.registered) || 0) + localRegisteredOffset)
  );
  const seatsLeft = Math.max(0, totalSeats - taken);
  const fillPercent = Math.round((taken / totalSeats) * 100);

  let status = { label: 'Open', className: 'status-open' };
  if (seatsLeft === 0) {
    status = { label: 'Sold Out', className: 'status-full' };
  } else if (fillPercent >= 75) {
    status = { label: 'Filling Fast', className: 'status-fast' };
  }

  return { totalSeats, taken, seatsLeft, fillPercent, status };
}

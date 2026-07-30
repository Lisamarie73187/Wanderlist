import { useState } from 'react';
import { dayCountBetween } from '../../lib/tripDates';
import type { Trip } from '../../types';

export const useTripDatesModal = (
  trip: Trip,
  onSaveDates: (tripId: string, startDate: string | null, endDate: string | null) => Promise<{ error: string } | null>,
) => {
  const [startDate, setStartDate] = useState(trip.startDate ?? '');
  const [endDate, setEndDate] = useState(trip.endDate ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const dayCount = startDate && endDate ? dayCountBetween(startDate, endDate) : null;
  const rangeInvalid = Boolean(startDate && endDate && dayCount === null);

  const save = async (): Promise<boolean> => {
    if (rangeInvalid) {
      setError('End date must be on or after the start date');
      return false;
    }

    setSaving(true);
    setError('');

    const result = await onSaveDates(trip.id, startDate || null, endDate || null);
    setSaving(false);

    if (result) {
      setError(result.error);
      return false;
    }

    return true;
  };

  return {
    startDate, setStartDate,
    endDate, setEndDate,
    dayCount, rangeInvalid,
    saving, error,
    save,
  };
};

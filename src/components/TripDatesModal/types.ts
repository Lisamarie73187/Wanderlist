import type { Trip } from '../../types';

export interface TripDatesModalProps {
  trip: Trip;
  onClose: () => void;
  onSaveDates: (tripId: string, startDate: string | null, endDate: string | null) => Promise<{ error: string } | null>;
}

export interface AddPlaceModalProps {
  tripId: string;
  userId: string;
  maxDay: number;
  onClose: () => void;
  onAdded: (row: Record<string, unknown>) => void;
}

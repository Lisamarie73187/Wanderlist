import type { Place } from '../../types';

export interface Member {
  user_id: string;
  email: string;
}

export interface BudgetPanelProps {
  tripId: string;
  places: Place[];
  members: Member[];
  currentUserId: string;
  onBack: () => void;
}

export interface ExpenseFormState {
  description: string;
  amount: string;
  placeId: string;
  splitWith: string[];
}

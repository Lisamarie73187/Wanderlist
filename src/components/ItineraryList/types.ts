import type { Trip, Place, Comment } from '../../types';

export interface ItineraryListProps {
  trip: Trip;
  places: Place[];
  comments?: Comment[];
  isOwner: boolean;
  onAddPlace: () => void;
  onLogout?: () => void;
  onDashboard?: () => void;
  onManageCollaborators?: () => void;
  onRenameTrip?: () => void;
  onSetStartDate?: () => void;
  onDeleteTrip?: () => void;
  shareButton?: React.ReactNode;
  onReorder: (places: Place[]) => void;
  onOpenBudget?: () => void;
  onSaveTrip?: () => void;
  onLogIn?: () => void;
  isGuest?: boolean;
  onSuggestPlaces?: (day?: number) => void;
}

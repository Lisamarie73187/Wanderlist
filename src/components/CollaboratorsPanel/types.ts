export interface CollaboratorsPanelProps {
  tripId: string;
  onClose: () => void;
}

export interface CollaboratorRow {
  user_id: string;
  email: string;
}

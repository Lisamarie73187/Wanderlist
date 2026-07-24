export interface DashboardPageProps {
  // No external props — route-level page component
}

export interface TripCardProps {
  trip: { name: string; created_at: string };
  onClick: () => void;
  badge?: string;
  onEdit?: () => void;
  onDelete?: () => void;
}

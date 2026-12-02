import { createContext, useContext, type ReactNode } from 'react';
import type { Place } from '../types';

export interface TripViewContextValue {
  selectedId: string | null;
  onSelectPlace: (place: Place) => void;
  onEditPlace: (place: Place) => void;
  onDeletePlace: (place: Place) => void;
}

const TripViewContext = createContext<TripViewContextValue | null>(null);

export function TripViewProvider({ value, children }: { value: TripViewContextValue; children: ReactNode }) {
  return <TripViewContext.Provider value={value}>{children}</TripViewContext.Provider>;
}

export const useTripViewContext = (): TripViewContextValue => {
  const ctx = useContext(TripViewContext);
  if (!ctx) throw new Error('useTripViewContext must be used inside <TripViewProvider>');
  return ctx;
};

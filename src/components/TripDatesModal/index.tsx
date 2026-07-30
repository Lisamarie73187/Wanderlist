import { Modal, Text, Field, Input, Button } from '../ui';
import type { TripDatesModalProps } from './types';
import { useTripDatesModal } from './useTripDatesModal';
import * as styles from './styles';

export function TripDatesModal({ trip, onClose, onSaveDates }: TripDatesModalProps) {
  const {
    startDate, setStartDate,
    endDate, setEndDate,
    dayCount, rangeInvalid,
    saving, error,
    save,
  } = useTripDatesModal(trip, onSaveDates);

  const handleSave = async () => {
    const ok = await save();
    if (!ok) return;
    onClose();
  };

  return (
    <Modal
      onClose={onClose}
      maxWidth={420}
      title={<Text variant="heading" style={{ fontSize: 'var(--font-size-xl)' }}>Trip Dates</Text>}
    >
      <div style={styles.fieldsRowStyle}>
        <div style={styles.fieldWrapperStyle}>
          <Field label="Start date">
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </Field>
        </div>
        <div style={styles.fieldWrapperStyle}>
          <Field label="End date">
            <Input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </Field>
        </div>
      </div>

      {dayCount && (
        <Text as="div" variant="body" tone="muted" style={styles.summaryStyle}>
          {dayCount} {dayCount === 1 ? 'day' : 'days'}
        </Text>
      )}

      {(error || rangeInvalid) && (
        <Text variant="body" tone="danger" style={{ marginBottom: '12px' }}>
          {error || 'End date must be on or after the start date'}
        </Text>
      )}

      <Button onClick={handleSave} loading={saving} style={{ width: '100%' }}>
        {saving ? 'Saving…' : 'Save'}
      </Button>
    </Modal>
  );
}

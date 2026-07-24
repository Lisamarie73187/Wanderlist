import { Sparkles, Plus } from 'lucide-react';
import { Modal, Text, Row, Stack, Card, Icon } from '../ui';
import type { AiSuggestionsPanelProps } from './types';
import { useAiSuggestionsPanel, SUGGESTION_CATEGORIES } from './useAiSuggestionsPanel';
import * as styles from './styles';

export function AiSuggestionsPanel({ tripId, userId, day, onClose, onAdded }: AiSuggestionsPanelProps) {
  const { suggestions, loading, error, category, setCategory, addingId, addSuggestion } =
    useAiSuggestionsPanel(tripId, day);

  const handleAdd = async (suggestion: (typeof suggestions)[number]) => {
    const result = await addSuggestion(suggestion, userId);
    if (!('error' in result)) onAdded(result);
  };

  return (
    <Modal
      onClose={onClose}
      anchor="top"
      maxWidth={560}
      title={
        <Text variant="heading" style={styles.titleStyle}>
          <Icon icon={Sparkles} size="lg" /> {day !== undefined ? `Suggestions for Day ${day}` : 'AI Suggestions'}
        </Text>
      }
    >
      <Text variant="body" tone="muted" style={styles.subtitleStyle}>
        Places near your itinerary, picked to complement what you've already planned.
      </Text>

      <Row gap={2} style={styles.categoryRowStyle}>
        <button style={styles.getCategoryPillStyle(category === null)} onClick={() => setCategory(null)}>
          All
        </button>
        {SUGGESTION_CATEGORIES.map((c) => (
          <button key={c} style={styles.getCategoryPillStyle(category === c)} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </Row>

      {loading && (
        <Text variant="body" tone="muted" style={styles.emptyStateStyle}>Thinking of good spots…</Text>
      )}

      {!loading && error && (
        <Text variant="body" tone="danger" style={styles.emptyStateStyle}>{error}</Text>
      )}

      {!loading && !error && suggestions.length === 0 && (
        <Text variant="body" tone="subtle" style={styles.emptyStateStyle}>No suggestions found nearby.</Text>
      )}

      {!loading && !error && suggestions.length > 0 && (
        <Stack gap={2}>
          {suggestions.map((s) => (
            <Card key={s.googlePlaceId} tone="sunken" radius="lg" padding="sm" elevation="none" style={styles.cardStyle}>
              <Row justify="between" align="start">
                <Stack gap={0} style={styles.cardBodyStyle}>
                  <Text as="span" variant="body" weight="semibold">{s.name}</Text>
                  <Text as="span" variant="caption" tone="muted">{s.category} · {s.address}</Text>
                  <Text as="p" variant="caption" tone="muted" style={styles.reasonTextStyle}>{s.reason}</Text>
                </Stack>
                <button
                  onClick={() => handleAdd(s)}
                  disabled={addingId === s.googlePlaceId}
                  aria-label={`Add ${s.name}`}
                  style={styles.getAddButtonStyle(addingId === s.googlePlaceId)}
                >
                  <Icon icon={Plus} size="sm" />
                </button>
              </Row>
            </Card>
          ))}
        </Stack>
      )}
    </Modal>
  );
}

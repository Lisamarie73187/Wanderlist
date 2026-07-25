import { useEffect } from 'react';
import { Sparkles, Plus, X, Utensils, BedDouble, Tent, Trees, Landmark, Globe } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Text, Row, Stack, Card, Icon } from '../ui';
import type { AiSuggestionsPanelProps } from './types';
import { useAiSuggestionsPanel, SUGGESTION_CATEGORIES } from './useAiSuggestionsPanel';
import * as styles from './styles';

const CATEGORY_ICONS: Record<(typeof SUGGESTION_CATEGORIES)[number], LucideIcon> = {
  Restaurant: Utensils,
  Lodging: BedDouble,
  Camping: Tent,
  Park: Trees,
  Attraction: Landmark,
};

export function AiSuggestionsPanel({
  tripId, userId, day, selectedSuggestionId, onSelectSuggestion, onClose, onAdded, onSuggestionsChange,
}: AiSuggestionsPanelProps) {
  const { suggestions, loading, error, category, selectCategory, closePicker, addingId, addSuggestion } =
    useAiSuggestionsPanel(tripId, day);

  useEffect(() => {
    onSuggestionsChange(suggestions);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suggestions]);

  const handleAdd = async (suggestion: (typeof suggestions)[number]) => {
    const result = await addSuggestion(suggestion, userId);
    if (!('error' in result)) onAdded(result);
  };

  const handleDone = () => {
    closePicker();
    onClose();
  };

  return (
    <div style={styles.panelStyle}>
      <div style={styles.headerStyle}>
        <Text as="span" variant="body" weight="semibold" style={styles.titleStyle}>
          <Icon icon={Sparkles} size="md" tone="accent" /> {category === null ? 'AI Suggestions' : 'Suggestions'}
        </Text>
        {category === null ? (
          <button style={styles.closeButtonStyle} onClick={onClose} aria-label="Close">
            <Icon icon={X} size="md" />
          </button>
        ) : (
          <button style={styles.doneButtonStyle} onClick={handleDone}>Done</button>
        )}
      </div>

      <div style={styles.bodyStyle}>
        {category === null ? (
          <>
            <Text variant="caption" tone="muted" style={styles.catHintStyle}>
              What kind of place are you looking for?
            </Text>
            <div style={styles.catGridStyle}>
              {SUGGESTION_CATEGORIES.map((c) => (
                <button key={c} style={styles.catButtonStyle} onClick={() => selectCategory(c)}>
                  <Icon icon={CATEGORY_ICONS[c]} size="md" tone="accent" />
                  {c}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <Row gap={1} style={styles.categoryRowStyle}>
              {SUGGESTION_CATEGORIES.map((c) => (
                <button key={c} style={styles.getCategoryPillStyle(category === c)} onClick={() => selectCategory(c)}>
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
              <>
                <Text as="p" variant="caption" tone="subtle" style={styles.resultCountStyle}>
                  {suggestions.length} suggestion{suggestions.length === 1 ? '' : 's'} nearby
                </Text>
                <Stack gap={2}>
                  {suggestions.map((s) => (
                    <Card
                      key={s.id}
                      tone="sunken"
                      radius="lg"
                      padding="sm"
                      elevation="none"
                      style={styles.getCardStyle(selectedSuggestionId === s.id)}
                      onClick={() => onSelectSuggestion(selectedSuggestionId === s.id ? null : s.id)}
                    >
                      <Row justify="between" align="start">
                        <Stack gap={0} style={styles.cardBodyStyle}>
                          <Text as="span" variant="body" weight="semibold">{s.name}</Text>
                          <Text as="span" variant="caption" tone="muted">{s.category} · {s.address}</Text>
                          <Text as="p" variant="caption" tone="muted" style={styles.reasonTextStyle}>{s.reason}</Text>
                          {s.website && (
                            <a
                              href={s.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              style={styles.websiteLinkStyle}
                            >
                              <Icon icon={Globe} size="sm" /> <Text as="span" variant="caption">Website</Text>
                            </a>
                          )}
                        </Stack>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleAdd(s); }}
                          disabled={addingId === s.id}
                          aria-label={`Add ${s.name}`}
                          style={styles.getAddButtonStyle(addingId === s.id)}
                        >
                          <Icon icon={Plus} size="sm" />
                        </button>
                      </Row>
                    </Card>
                  ))}
                </Stack>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

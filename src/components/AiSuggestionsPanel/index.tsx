import { useEffect } from 'react';
import { Sparkles, Plus, X, Search, Globe } from 'lucide-react';
import { Text, Row, Stack, Card, Icon, Input } from '../ui';
import type { AiSuggestionsPanelProps } from './types';
import { useAiSuggestionsPanel } from './useAiSuggestionsPanel';
import * as styles from './styles';

export function AiSuggestionsPanel({
  tripId, userId, day, selectedSuggestionId, onSelectSuggestion, onClose, onAdded, onSuggestionsChange,
}: AiSuggestionsPanelProps) {
  const {
    suggestions, loading, error,
    query, setQuery, submittedQuery, submitQuery, closePicker,
    addingId, addSuggestion,
  } = useAiSuggestionsPanel(tripId, day);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitQuery();
  };

  return (
    <div style={styles.panelStyle}>
      <div style={styles.headerStyle}>
        <Text as="span" variant="body" weight="semibold" style={styles.titleStyle}>
          <Icon icon={Sparkles} size="md" tone="accent" /> {submittedQuery === null ? 'AI Suggestions' : 'Suggestions'}
        </Text>
        {submittedQuery === null ? (
          <button style={styles.closeButtonStyle} onClick={onClose} aria-label="Close">
            <Icon icon={X} size="md" />
          </button>
        ) : (
          <button style={styles.doneButtonStyle} onClick={handleDone}>Done</button>
        )}
      </div>

      <div style={styles.bodyStyle}>
        {submittedQuery === null && (
          <Text variant="caption" tone="muted" style={styles.searchHintStyle}>
            What are you looking for? Try "a quiet coffee shop" or "kid-friendly activity."
          </Text>
        )}

        <form onSubmit={handleSubmit}>
          <Row gap={2} style={styles.searchRowStyle}>
            <Input
              type="text"
              placeholder="Search for a place…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={styles.searchInputStyle}
            />
            <button type="submit" aria-label="Search" style={styles.searchButtonStyle}>
              <Icon icon={Search} size="sm" />
            </button>
          </Row>
        </form>

        {submittedQuery !== null && !loading && (
          <Text as="p" variant="caption" tone="subtle" style={styles.activeQueryStyle}>
            Results for "{submittedQuery}"
          </Text>
        )}

        {loading && (
          <Text variant="body" tone="muted" style={styles.emptyStateStyle}>Thinking of good spots…</Text>
        )}

        {!loading && error && (
          <Text variant="body" tone="danger" style={styles.emptyStateStyle}>{error}</Text>
        )}

        {!loading && !error && submittedQuery !== null && suggestions.length === 0 && (
          <Text variant="body" tone="subtle" style={styles.emptyStateStyle}>No suggestions found.</Text>
        )}

        {!loading && !error && suggestions.length > 0 && (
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
                    <Text as="span" variant="caption" tone="muted">{s.category}</Text>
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
        )}
      </div>
    </div>
  );
}

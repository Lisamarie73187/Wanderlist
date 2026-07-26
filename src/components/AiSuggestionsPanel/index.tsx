import { useEffect } from 'react';
import { Sparkles, Plus, X, Search, Globe, ChevronLeft, ChevronRight, Image as ImageIcon } from 'lucide-react';
import { Text, Row, Stack, Card, Icon, Input } from '../ui';
import type { AiSuggestionsPanelProps } from './types';
import { useAiSuggestionsPanel } from './useAiSuggestionsPanel';
import type { Suggestion } from '../../hooks/useSuggestions';
import * as styles from './styles';

export function AiSuggestionsPanel({
  tripId, userId, day, selectedSuggestionId, onSelectSuggestion, onClose, onAdded, onSuggestionsChange,
}: AiSuggestionsPanelProps) {
  const {
    view, activeCategoryLabel, selectCategory, backToExplore,
    categories, categoriesLoading,
    suggestions, loading, error,
    query, setQuery, submittedQuery, submitQuery, closePicker,
    addingId, addSuggestion,
  } = useAiSuggestionsPanel(tripId, day);

  useEffect(() => {
    onSuggestionsChange(view === 'explore' ? [] : suggestions);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suggestions, view]);

  const handleAdd = async (suggestion: Suggestion) => {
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

  const showResults = view === 'category' || view === 'search-results';

  return (
    <div style={styles.panelStyle}>
      <div style={styles.headerStyle}>
        {view === 'category' ? (
          <button style={styles.backButtonStyle} onClick={backToExplore} aria-label="Back to Explore">
            <Icon icon={ChevronLeft} size="md" />
            <Text as="span" variant="body" weight="semibold">{activeCategoryLabel}</Text>
          </button>
        ) : (
          <Text as="span" variant="body" weight="semibold" style={styles.titleStyle}>
            <Icon icon={Sparkles} size="md" tone="accent" /> {view === 'explore' ? 'AI Suggestions' : 'Suggestions'}
          </Text>
        )}
        {showResults ? (
          <button style={styles.doneButtonStyle} onClick={handleDone}>Done</button>
        ) : (
          <button style={styles.closeButtonStyle} onClick={onClose} aria-label="Close">
            <Icon icon={X} size="md" />
          </button>
        )}
      </div>

      <div style={styles.bodyStyle}>
        {view === 'explore' && (
          <>
            <Text variant="subheading" weight="semibold" style={styles.exploreHintStyle}>
              Explore
            </Text>
            <div style={styles.exploreRowWrapStyle}>
              <div style={styles.exploreRowStyle}>
                {categoriesLoading && (
                  <Text variant="caption" tone="subtle">Finding things to explore…</Text>
                )}
                {!categoriesLoading && categories.map((c) => (
                  <button
                    key={c.label}
                    style={styles.exploreCardStyle}
                    onClick={() => selectCategory(c.label, c.query)}
                  >
                    {c.photoUrl ? (
                      <img src={c.photoUrl} alt={c.label} style={styles.exploreCardPhotoStyle} />
                    ) : (
                      <div style={styles.exploreCardPhotoPlaceholderStyle}>
                        <Icon icon={ImageIcon} size="lg" />
                      </div>
                    )}
                    <Text as="span" variant="caption" weight="semibold" style={styles.exploreCardLabelStyle}>
                      {c.label}
                    </Text>
                  </button>
                ))}
              </div>
              {!categoriesLoading && categories.length > 0 && (
                <div style={styles.exploreScrollHintStyle}>
                  <span style={styles.exploreScrollHintIconStyle}>
                    <Icon icon={ChevronRight} size="sm" />
                  </span>
                </div>
              )}
            </div>

            <Text variant="caption" tone="muted" style={styles.searchHintStyle}>
              Or search for something specific — "a quiet coffee shop," "kid-friendly activity."
            </Text>
          </>
        )}

        {view !== 'category' && (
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
        )}

        {view === 'search-results' && submittedQuery !== null && !loading && (
          <Text as="p" variant="caption" tone="subtle" style={styles.activeQueryStyle}>
            Results for "{submittedQuery}"
          </Text>
        )}

        {showResults && loading && (
          <Text variant="body" tone="muted" style={styles.emptyStateStyle}>Finding good spots…</Text>
        )}

        {showResults && !loading && error && (
          <Text variant="body" tone="danger" style={styles.emptyStateStyle}>{error}</Text>
        )}

        {showResults && !loading && !error && suggestions.length === 0 && (
          <Text variant="body" tone="subtle" style={styles.emptyStateStyle}>No suggestions found.</Text>
        )}

        {showResults && !loading && !error && suggestions.length > 0 && (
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
                <Row gap={2} align="start">
                  {s.photoUrl && <img src={s.photoUrl} alt={s.name} style={styles.resultPhotoStyle} />}
                  <Stack gap={0} style={styles.cardBodyStyle}>
                    <Text as="span" variant="body" weight="semibold">{s.name}</Text>
                    <Text as="span" variant="caption" tone="muted">{s.category}</Text>
                    {(s.reason ?? s.description) && (
                      <Text as="p" variant="caption" tone="muted" style={styles.reasonTextStyle}>
                        {s.reason ?? s.description}
                      </Text>
                    )}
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

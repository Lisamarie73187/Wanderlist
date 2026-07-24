import type { ReactNode } from 'react';
import { Map, Wallet, Users, Pencil, Trash2, Calendar, Phone, Car } from 'lucide-react';
import { Page, Stack, Row, Text, Card, Field, Input, TextArea, Select, Button, Icon, StarRating } from '../../components/ui';
import * as styles from './styles';

const TEXT_VARIANTS = ['title', 'heading', 'subheading', 'body', 'caption', 'label'] as const;
const TEXT_TONES = ['default', 'muted', 'subtle', 'danger', 'success'] as const;
const CARD_ELEVATIONS = ['none', 'sm', 'md', 'lg', 'xl'] as const;
const CARD_RADII = ['none', 'sm', 'md', 'lg'] as const;
const ICON_SIZES = ['sm', 'md', 'lg', 'xl'] as const;
const ICON_TONES = ['default', 'muted', 'subtle', 'accent', 'danger', 'success', 'star'] as const;
const SAMPLE_ICONS = [Map, Wallet, Users, Pencil, Trash2, Calendar, Phone, Car];

export function StyleguidePage() {
  return (
    <Page align="top" title="Styleguide" subtitle="Every primitive in src/components/ui, and every variant.">
      <Stack gap={8}>
        <Section title="Text">
          <Stack gap={4}>
            {TEXT_VARIANTS.map((variant) => (
              <Text key={variant} variant={variant}>
                {variant} — The quick brown fox
              </Text>
            ))}
          </Stack>
          <Text variant="subheading" style={{ marginTop: '24px' }}>Tones (on body variant)</Text>
          <Row gap={4} wrap style={{ marginTop: '8px' }}>
            {TEXT_TONES.map((tone) => (
              <Text key={tone} variant="body" tone={tone}>{tone}</Text>
            ))}
          </Row>
          <div style={styles.onAccentSwatch}>
            <Text variant="body" tone="on-accent">on-accent (shown on brand background)</Text>
          </div>
        </Section>

        <Section title="Stack & Row">
          <Text variant="caption" tone="muted">Stack — vertical, gap 2</Text>
          <Stack gap={2} style={styles.demoBox}>
            <div style={styles.demoChip}>A</div>
            <div style={styles.demoChip}>B</div>
            <div style={styles.demoChip}>C</div>
          </Stack>
          <Text variant="caption" tone="muted" style={{ marginTop: '16px' }}>Row — horizontal, gap 3, justify between</Text>
          <Row gap={3} justify="between" style={styles.demoBox}>
            <div style={styles.demoChip}>A</div>
            <div style={styles.demoChip}>B</div>
            <div style={styles.demoChip}>C</div>
          </Row>
        </Section>

        <Section title="Card">
          <Text variant="caption" tone="muted">Elevation</Text>
          <Row gap={4} wrap style={{ marginTop: '8px', marginBottom: '20px' }}>
            {CARD_ELEVATIONS.map((elevation) => (
              <Card key={elevation} elevation={elevation} padding="md" style={{ width: '140px' }}>
                <Text variant="caption">elevation="{elevation}"</Text>
              </Card>
            ))}
          </Row>
          <Text variant="caption" tone="muted">Radius</Text>
          <Row gap={4} wrap style={{ marginTop: '8px' }}>
            {CARD_RADII.map((radius) => (
              <Card key={radius} radius={radius} elevation="sm" padding="md" style={{ width: '140px' }}>
                <Text variant="caption">radius="{radius}"</Text>
              </Card>
            ))}
          </Row>
        </Section>

        <Section title="Button">
          <Row gap={3} wrap align="center">
            <Button variant="primary">Primary</Button>
            <Button variant="primary" loading>Loading</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="secondary" disabled>Disabled</Button>
          </Row>
        </Section>

        <Section title="Field, Input, TextArea, Select">
          <Stack gap={5} style={{ maxWidth: '360px' }}>
            <Field label="Email">
              <Input type="email" placeholder="you@example.com" />
            </Field>
            <Field label="Password" error="Password must be at least 6 characters">
              <Input type="password" placeholder="••••••••" />
            </Field>
            <Field label="Notes" helper="Shown to collaborators">
              <TextArea placeholder="Add a note…" />
            </Field>
            <Field label="Day">
              <Select defaultValue="1">
                <option value="1">Day 1</option>
                <option value="2">Day 2</option>
                <option value="3">Day 3</option>
              </Select>
            </Field>
          </Stack>
        </Section>

        <Section title="Icon">
          <Text variant="caption" tone="muted">Sample glyphs</Text>
          <Row gap={4} wrap align="center" style={{ marginTop: '8px', marginBottom: '20px' }}>
            {SAMPLE_ICONS.map((glyph, i) => (
              <Icon key={i} icon={glyph} size="lg" />
            ))}
          </Row>
          <Text variant="caption" tone="muted">Sizes (Map)</Text>
          <Row gap={4} wrap align="center" style={{ marginTop: '8px', marginBottom: '20px' }}>
            {ICON_SIZES.map((size) => (
              <Row key={size} gap={2} align="center">
                <Icon icon={Map} size={size} />
                <Text variant="caption" tone="muted">{size}</Text>
              </Row>
            ))}
          </Row>
          <Text variant="caption" tone="muted">Tones (Wallet)</Text>
          <Row gap={4} wrap align="center" style={{ marginTop: '8px' }}>
            {ICON_TONES.map((tone) => (
              <Row key={tone} gap={2} align="center">
                <Icon icon={Wallet} size="lg" tone={tone} />
                <Text variant="caption" tone="muted">{tone}</Text>
              </Row>
            ))}
          </Row>
        </Section>

        <Section title="StarRating">
          <Stack gap={3}>
            {[5, 4.5, 3.5, 2, 0].map((rating) => (
              <Row key={rating} gap={3} align="center">
                <StarRating rating={rating} reviewCount={128} />
                <Text variant="caption" tone="subtle">rating={rating}</Text>
              </Row>
            ))}
          </Stack>
        </Section>

        <Section title="Page">
          <Text variant="body" tone="muted">
            This page itself is a <code>&lt;Page align="top" title="…" subtitle="…"&gt;</code>.
            The centered, gradient-background variant (used by auth flows) is
            <code> &lt;Page align="center" background="brand"&gt;</code> — see InvitePage once migrated.
          </Text>
        </Section>
      </Stack>
    </Page>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <Text variant="heading" style={styles.sectionHeading}>{title}</Text>
      {children}
    </section>
  );
}

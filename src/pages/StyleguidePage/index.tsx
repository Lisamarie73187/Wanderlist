import type { ReactNode } from 'react';
import { Page, Stack, Row, Text, Card, Field, Input, TextArea, Select, Button } from '../../components/ui';
import * as styles from './styles';

const TEXT_VARIANTS = ['title', 'heading', 'subheading', 'body', 'caption', 'label'] as const;
const TEXT_TONES = ['default', 'muted', 'subtle', 'danger', 'success'] as const;
const CARD_ELEVATIONS = ['none', 'sm', 'md', 'lg', 'xl'] as const;
const CARD_RADII = ['none', 'sm', 'md', 'lg'] as const;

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

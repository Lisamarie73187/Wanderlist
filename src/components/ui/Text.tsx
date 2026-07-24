import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';
import './Text.css';

export type TextVariant = 'title' | 'heading' | 'subheading' | 'body' | 'caption' | 'label';
export type TextTone = 'default' | 'muted' | 'subtle' | 'danger' | 'success' | 'on-accent';
export type TextWeight = 'regular' | 'medium' | 'semibold' | 'bold' | 'extrabold';

const DEFAULT_ELEMENT: Record<TextVariant, ElementType> = {
  title: 'h1',
  heading: 'h2',
  subheading: 'h3',
  body: 'p',
  caption: 'p',
  label: 'label',
};

export interface TextProps extends ComponentPropsWithoutRef<'p'> {
  as?: ElementType;
  variant?: TextVariant;
  tone?: TextTone;
  weight?: TextWeight;
  children?: ReactNode;
}

/**
 * The single text primitive. `variant` picks the size/role (title, heading,
 * subheading, body, caption, label) and its semantic default element;
 * `tone` and `weight` are independent overrides applied on top.
 */
export const Text = forwardRef<HTMLElement, TextProps>(function Text(
  { as, variant = 'body', tone = 'default', weight, className, style, children, ...rest },
  ref,
) {
  const Component = as ?? DEFAULT_ELEMENT[variant];
  const classes = ['ui-text', className].filter(Boolean).join(' ');

  return (
    <Component
      ref={ref}
      className={classes}
      data-variant={variant}
      data-tone={tone === 'default' ? undefined : tone}
      data-weight={weight}
      style={style}
      {...rest}
    >
      {children}
    </Component>
  );
});

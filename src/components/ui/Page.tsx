import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { Text } from './Text';
import './Page.css';

export type PageBackground = 'plain' | 'brand';
export type PageAlign = 'top' | 'center';

export interface PageProps extends Omit<ComponentPropsWithoutRef<'main'>, 'title'> {
  background?: PageBackground;
  /** "top" for a scrolling page with a header; "center" for a centered card (auth flows). */
  align?: PageAlign;
  title?: ReactNode;
  subtitle?: ReactNode;
  maxWidth?: number | string;
  children?: ReactNode;
}

/** Page shell: full-height background, centered max-width container, optional title/subtitle. */
export const Page = forwardRef<HTMLElement, PageProps>(function Page(
  { background = 'plain', align = 'top', title, subtitle, maxWidth, className, style, children, ...rest },
  ref,
) {
  const classes = ['ui-page', className].filter(Boolean).join(' ');
  const containerStyle = maxWidth !== undefined ? { maxWidth } : undefined;

  return (
    <main
      ref={ref}
      className={classes}
      data-background={background}
      data-align={align}
      style={style}
      {...rest}
    >
      <div className="ui-page-container" style={containerStyle}>
        {(title || subtitle) && (
          <div className="ui-page-header">
            {title && (
              <Text variant="title" tone={background === 'brand' ? 'on-accent' : 'default'}>
                {title}
              </Text>
            )}
            {subtitle && (
              <Text variant="body" tone={background === 'brand' ? 'on-accent' : 'muted'}>
                {subtitle}
              </Text>
            )}
          </div>
        )}
        {children}
      </div>
    </main>
  );
});

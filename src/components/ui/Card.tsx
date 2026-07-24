import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';
import './Card.css';

export type CardTone = 'surface' | 'sunken' | 'accent-wash' | 'success-wash';
export type CardRadius = 'none' | 'sm' | 'md' | 'lg';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg' | 'xl';
export type CardElevation = 'none' | 'sm' | 'md' | 'lg' | 'xl';

export interface CardProps extends ComponentPropsWithoutRef<'div'> {
  as?: ElementType;
  tone?: CardTone;
  radius?: CardRadius;
  padding?: CardPadding;
  elevation?: CardElevation;
  children?: ReactNode;
}

/** Surface primitive: background + radius + padding + shadow, all token-driven. */
export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  {
    as: Component = 'div',
    tone = 'surface',
    radius = 'md',
    padding = 'md',
    elevation = 'sm',
    className,
    style,
    children,
    ...rest
  },
  ref,
) {
  const classes = ['ui-card', className].filter(Boolean).join(' ');

  return (
    <Component
      ref={ref}
      className={classes}
      data-tone={tone}
      data-radius={radius}
      data-padding={padding}
      data-elevation={elevation}
      style={style}
      {...rest}
    >
      {children}
    </Component>
  );
});

import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';
import type { StackAlign, StackGap, StackJustify } from './Stack';
import './Row.css';

export interface RowProps extends ComponentPropsWithoutRef<'div'> {
  as?: ElementType;
  gap?: StackGap;
  align?: StackAlign;
  justify?: StackJustify;
  wrap?: boolean;
  children?: ReactNode;
}

/** Horizontal layout primitive — flex row with a token-driven gap. */
export const Row = forwardRef<HTMLDivElement, RowProps>(function Row(
  { as: Component = 'div', gap = 3, align, justify, wrap, className, style, children, ...rest },
  ref,
) {
  const classes = ['ui-row', className].filter(Boolean).join(' ');

  return (
    <Component
      ref={ref}
      className={classes}
      data-gap={gap}
      data-align={align}
      data-justify={justify}
      data-wrap={wrap === undefined ? undefined : wrap ? 'wrap' : 'nowrap'}
      style={style}
      {...rest}
    >
      {children}
    </Component>
  );
});

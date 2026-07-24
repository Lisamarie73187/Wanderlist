import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';
import './Stack.css';

export type StackGap = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 8;
export type StackAlign = 'start' | 'center' | 'end' | 'stretch';
export type StackJustify = 'start' | 'center' | 'end' | 'between';

export interface StackProps extends ComponentPropsWithoutRef<'div'> {
  as?: ElementType;
  gap?: StackGap;
  align?: StackAlign;
  justify?: StackJustify;
  children?: ReactNode;
}

/** Vertical layout primitive — flex column with a token-driven gap. */
export const Stack = forwardRef<HTMLDivElement, StackProps>(function Stack(
  { as: Component = 'div', gap = 3, align, justify, className, style, children, ...rest },
  ref,
) {
  const classes = ['ui-stack', className].filter(Boolean).join(' ');

  return (
    <Component
      ref={ref}
      className={classes}
      data-gap={gap}
      data-align={align}
      data-justify={justify}
      style={style}
      {...rest}
    >
      {children}
    </Component>
  );
});

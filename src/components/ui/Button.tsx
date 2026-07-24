import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import './Button.css';

export type ButtonVariant = 'primary' | 'secondary';

export interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
  variant?: ButtonVariant;
  /** Shows the dimmed/disabled state while an async action is in flight. */
  loading?: boolean;
  children: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', loading = false, disabled = false, className, style, children, ...rest },
  ref,
) {
  const isDisabled = disabled || loading;
  const classes = ['ui-button', className].filter(Boolean).join(' ');

  return (
    <button
      ref={ref}
      className={classes}
      data-variant={variant}
      data-disabled={isDisabled ? 'true' : undefined}
      disabled={isDisabled}
      style={style}
      {...rest}
    >
      {children}
    </button>
  );
});

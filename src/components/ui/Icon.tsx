import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import type { LucideIcon } from 'lucide-react';
import './Icon.css';

export type IconSize = 'sm' | 'md' | 'lg' | 'xl';
export type IconTone =
  | 'inherit' | 'default' | 'muted' | 'subtle'
  | 'accent' | 'danger' | 'success' | 'star' | 'on-accent';

export interface IconProps extends Omit<ComponentPropsWithoutRef<'span'>, 'color'> {
  /** The lucide icon component to render, e.g. `icon={Trash2}`. */
  icon: LucideIcon;
  size?: IconSize;
  /** Color of the glyph. `inherit` (default) uses the surrounding `currentColor`. */
  tone?: IconTone;
  /** Fill the glyph solid (e.g. a filled star) instead of stroke-only. */
  filled?: boolean;
}

/**
 * The single icon primitive. Wraps a lucide glyph in a span whose `font-size`
 * (a token, via `size`) drives the glyph's `1em` dimensions and whose `color`
 * (via `tone`, default `currentColor`) drives its stroke/fill — so an Icon
 * aligns with adjacent text by default. Decorative unless given an `aria-label`.
 */
export const Icon = forwardRef<HTMLSpanElement, IconProps>(function Icon(
  { icon: Glyph, size = 'md', tone = 'inherit', filled = false, className, style, ...rest },
  ref,
) {
  const label = rest['aria-label'];
  const classes = ['ui-icon', className].filter(Boolean).join(' ');

  return (
    <span
      ref={ref}
      className={classes}
      data-size={size}
      data-tone={tone === 'inherit' ? undefined : tone}
      role={label ? 'img' : undefined}
      aria-hidden={label ? undefined : true}
      style={style}
      {...rest}
    >
      <Glyph
        width="1em"
        height="1em"
        stroke="currentColor"
        fill={filled ? 'currentColor' : 'none'}
        aria-hidden
        focusable={false}
      />
    </span>
  );
});

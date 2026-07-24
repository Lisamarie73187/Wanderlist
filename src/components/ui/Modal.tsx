import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { X } from 'lucide-react';
import { Icon } from './Icon';
import './Modal.css';

export type ModalAnchor = 'top' | 'center' | 'bottom';

export interface ModalProps extends Omit<ComponentPropsWithoutRef<'div'>, 'title' | 'onClose'> {
  onClose: () => void;
  /** Vertical position of the panel within the viewport. */
  anchor?: ModalAnchor;
  maxWidth?: number | string;
  /** Header title — pass a <Text> so the caller controls its exact size/weight. */
  title?: ReactNode;
  /** Hides the header row entirely (no title, no close button in the header). */
  hideHeader?: boolean;
  children?: ReactNode;
}

/**
 * Shared modal shell: dimmed backdrop + panel + optional header/close button.
 * Content (form fields, text) is passed as children using the other ui/
 * primitives (Field, Input, Button, Text, ...).
 */
export function Modal({
  onClose,
  anchor = 'center',
  maxWidth = 480,
  title,
  hideHeader = false,
  className,
  style,
  children,
  ...rest
}: ModalProps) {
  const classes = ['ui-modal-panel', className].filter(Boolean).join(' ');

  return (
    <div className="ui-modal-backdrop" data-anchor={anchor} onClick={onClose}>
      <div
        className={classes}
        data-anchor={anchor}
        style={{ maxWidth, ...style }}
        onClick={(e) => e.stopPropagation()}
        {...rest}
      >
        {!hideHeader && (
          <div className="ui-modal-header">
            {title}
            <button onClick={onClose} className="ui-modal-close" aria-label="Close"><Icon icon={X} size="md" /></button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

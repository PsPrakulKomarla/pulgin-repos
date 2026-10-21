// Motion Utilities
// Type helpers for Motion components to avoid event handler conflicts

import * as React from 'react';
import type { ReactNode, ComponentPropsWithRef, ElementType } from 'react';

// Event handler types that conflict between React and Motion
export type ConflictingEventHandlers = 
  | 'onAnimationStart'
  | 'onAnimationEnd'
  | 'onAnimationIteration'
  | 'onTransitionStart'
  | 'onTransitionEnd'
  | 'onTransitionCancel'
  | 'onTransitionRun'
  | 'onDragStart'
  | 'onDrag'
  | 'onDragEnd'
  | 'onDragEnter'
  | 'onDragLeave'
  | 'onDragOver'
  | 'onDrop'
  | 'onSelect'
  | 'onChange'
  | 'onBeforeInput'
  | 'onInput'
  | 'onCompositionStart'
  | 'onCompositionEnd'
  | 'onCompositionUpdate'
  | 'onPointerOver'
  | 'onPointerEnter'
  | 'onPointerDown'
  | 'onPointerMove'
  | 'onPointerUp'
  | 'onPointerLeave'
  | 'onPointerCancel'
  | 'onPointerOut'
  | 'onWheel'
  | 'onTouchStart'
  | 'onTouchMove'
  | 'onTouchEnd'
  | 'onTouchCancel';

// Utility type to create Motion-compatible props from HTML attributes
export type MotionCompatibleProps<T extends ElementType> = Omit<
  React.ComponentPropsWithoutRef<T>,
  ConflictingEventHandlers
>;

// Helper to extract safe props for Motion components
export function extractMotionProps<T extends Record<string, unknown>>(props: T): T {
  const conflictingHandlers: ConflictingEventHandlers[] = [
    'onAnimationStart',
    'onAnimationEnd',
    'onAnimationIteration',
    'onTransitionStart',
    'onTransitionEnd',
    'onTransitionCancel',
    'onTransitionRun',
    'onDragStart',
    'onDrag',
    'onDragEnd',
    'onDragEnter',
    'onDragLeave',
    'onDragOver',
    'onDrop',
    'onSelect',
    'onChange',
    'onBeforeInput',
    'onInput',
    'onCompositionStart',
    'onCompositionEnd',
    'onCompositionUpdate',
    'onPointerOver',
    'onPointerEnter',
    'onPointerDown',
    'onPointerMove',
    'onPointerUp',
    'onPointerLeave',
    'onPointerCancel',
    'onPointerOut',
    'onWheel',
    'onTouchStart',
    'onTouchMove',
    'onTouchEnd',
    'onTouchCancel',
  ];

  const safeProps = { ...props };
  for (const handler of conflictingHandlers) {
    delete safeProps[handler];
  }
  return safeProps;
}

// Type-safe wrapper for Motion components
export type MotionComponentProps<T extends ElementType> = 
  MotionCompatibleProps<T> & {
    ref?: React.Ref<ComponentPropsWithRef<T>>;
  };
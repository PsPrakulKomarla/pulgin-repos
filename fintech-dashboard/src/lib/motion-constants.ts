// Motion transition constants for Framer Motion v12
// Exported as `as const` to preserve literal types

export const SPRING_BOUNCE = {
  type: 'spring',
  stiffness: 260,
  damping: 20,
} as const;

export const SPRING_PRESS = {
  type: 'spring',
  stiffness: 400,
  damping: 30,
} as const;

export const SPRING_GENTLE = {
  type: 'spring',
  stiffness: 120,
  damping: 14,
} as const;

// Standard easing using named easing string – Framer Motion accepts this.
export const EASE_IN_OUT = 'easeInOut' as const;

// Normal transition using the named easing.
export const TRANSITION_NORMAL = {
  duration: 0.25,
  ease: EASE_IN_OUT,
} as const;

// Stagger delay for child animations.
export const STAGGER_CHILDREN = 0.06 as const;



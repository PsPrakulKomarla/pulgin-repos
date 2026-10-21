// Motion Tokens & Physics Curves
// Mirror CSS variables and drive all spring animations

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
export const EASE_EMPHASIZED = [0.2, 0, 0, 1] as const;

export const SPRING_PRESS = { type: 'spring', stiffness: 500, damping: 30, mass: 0.6 };
export const SPRING_BOUNCE = { type: 'spring', stiffness: 300, damping: 18, mass: 0.8 };
export const SPRING_SWAP = { type: 'spring', stiffness: 460, damping: 30, mass: 0.55 };
export const SPRING_PANEL = { type: 'spring', stiffness: 420, damping: 40, mass: 0.5 };
export const SPRING_LAYOUT = { type: 'spring', stiffness: 360, damping: 32, mass: 0.6 };
export const SPRING_GENTLE = { type: 'spring', stiffness: 180, damping: 24, mass: 1.0 };
export const SPRING_SNAPPY = { type: 'spring', stiffness: 600, damping: 35, mass: 0.5 };
export const SPRING_FLOAT = { type: 'spring', stiffness: 120, damping: 14, mass: 0.8 };
export const SPRING_MOUSE = { type: 'spring', stiffness: 200, damping: 15, mass: 0.3 };
export const SPRING_GLIDE = { type: 'spring', stiffness: 700, damping: 50, mass: 0.5 };

export const TRANSITION_FAST = { duration: 0.15, ease: EASE_OUT };
export const TRANSITION_NORMAL = { duration: 0.25, ease: EASE_OUT };
export const TRANSITION_SLOW = { duration: 0.4, ease: EASE_OUT };

export const STAGGER_CHILDREN = 0.06;
export const STAGGER_DELAY = 0.04;
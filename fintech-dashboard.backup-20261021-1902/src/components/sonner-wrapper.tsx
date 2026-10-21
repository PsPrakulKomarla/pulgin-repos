/* SonnerWrapper - Wrapper for Sonner toast notifications
   Following Emil Kowalski's animation philosophy:
   - Sonner toasts use CSS transitions (interruptible)
   - GPU-accelerated properties
   - Reduced motion support
   - Accessible alert patterns
*/

import { ReactNode } from "react";
import { Toaster } from "sonner";

export function SonnerWrapper(): ReactNode {
  return (
    <Toaster
      limit={3}
      // Per Emil Kowalski: reduced motion - gentler variants
      // Sonner already handles reduced motion via prefers-reduced-motion
      // We just ensure the container is accessible
    />
  );
}
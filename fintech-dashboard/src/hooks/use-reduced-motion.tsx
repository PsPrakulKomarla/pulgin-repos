/* useReducedMotion - Hook for detecting reduced motion preference
   Following Emil Kowalski's animation philosophy:
   - Reduced motion means fewer and gentler animations, not zero
   - Keep transitions that aid comprehension
   - Remove movement and position changes for reduced motion users
*/

import { useMediaQuery } from "@react-aria/media-query";
import { useEffect, useState } from "react";

export function useReducedMotion(): boolean {
  const [reduce, setReduce] = useState<boolean>(false);

  useEffect(() => {
    // Check for prefers-reduced-motion media query
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mql.matches);

    const listener = (e: MediaQueryListEvent) => {
      setReduce(e.matches);
    };

    if (mql.addEventListener) {
      mql.addEventListener("change", listener);
    } else {
      mql.addListener(listener);
    }

    return () => {
      if (mql.removeEventListener) {
        mql.removeEventListener("change", listener);
      } else {
        mql.removeListener(listener);
      }
    };
  }, []);

  return reduce;
}
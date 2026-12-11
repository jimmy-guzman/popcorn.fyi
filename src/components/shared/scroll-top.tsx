import { ChevronUpIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

const scrollToTop = () => {
  window.scrollTo({
    behavior: globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
    top: 0,
  });
};

export const ScrollTop = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > window.innerHeight);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <Button
      // Sticky keeps the button inside the page column, clear of the docked Ask panel. The negative margin is the button's height, so it adds no space below the footer.
      className="sticky bottom-4 z-40 -mt-9 mr-4 ml-auto flex"
      onClick={scrollToTop}
      size="icon-lg"
      variant="outline"
    >
      <ChevronUpIcon aria-hidden />
      <span className="sr-only">Scroll to top</span>
    </Button>
  );
};

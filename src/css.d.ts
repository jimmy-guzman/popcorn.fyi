import "react";

declare module "react" {
  // A style object takes CSS custom properties, and React's types list only the standard ones.
  interface CSSProperties {
    [property: `--${string}`]: string;
  }
}

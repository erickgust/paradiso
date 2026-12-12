import "react";

declare module "react" {
  interface CSSProperties {
    "--longest-word"?: number;
    "--title-length"?: number;
    "--hero-size"?: string;
    "--hero-size-md"?: string;
  }
}

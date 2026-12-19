import { ReactNode } from "react";

// The site has one look now. This stays so pages that wrap in it keep working.
export function ThemeProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

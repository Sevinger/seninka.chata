import type { ReactNode } from "react";

export default function Template({ children }: { children: ReactNode }) {
  return <div className="sen-page-enter">{children}</div>;
}

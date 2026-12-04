import type { ReactNode } from "react";

export function MainColumn({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[72rem] space-y-6 px-4 pb-8 md:px-6">
      {children}
    </div>
  );
}
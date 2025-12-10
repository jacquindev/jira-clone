import React from "react";

export const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="relative flex min-h-svh w-full flex-col items-center justify-center overflow-hidden bg-background">
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage: `
        radial-gradient(circle at center, var(--primary) 0%, transparent 70%)
      `,
          opacity: 0.6,
        }}
      />
      <div className="relative z-10 container p-6 md:p-10">{children}</div>
    </div>
  );
};

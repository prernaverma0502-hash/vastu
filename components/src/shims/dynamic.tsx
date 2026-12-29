/** Drop-in replacement for `next/dynamic` using React.lazy. */
import * as React from "react";

type Loaded<P> = React.ComponentType<P> | { default: React.ComponentType<P> };

export default function dynamic<P extends object>(
  loader: () => Promise<Loaded<P>>,
  options?: { loading?: React.ComponentType; ssr?: boolean }
): React.ComponentType<P> {
  const Lazy = React.lazy(async () => {
    const mod = await loader();
    return { default: "default" in mod ? mod.default : mod };
  });
  const Fallback = options?.loading;
  function DynamicComponent(props: P) {
    return (
      <React.Suspense fallback={Fallback ? <Fallback /> : null}>
        <Lazy {...(props as P & React.JSX.IntrinsicAttributes)} />
      </React.Suspense>
    );
  }
  return DynamicComponent;
}

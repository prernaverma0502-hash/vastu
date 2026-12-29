/**
 * Drop-in replacement for `next/image`: a plain <img> with lazy loading.
 * `fill` makes the image cover its (relatively positioned) parent, like Next.js.
 */
import * as React from "react";

export interface ImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src" | "width" | "height"> {
  src: string | { src: string };
  alt: string;
  width?: number | `${number}`;
  height?: number | `${number}`;
  fill?: boolean;
  sizes?: string;
  priority?: boolean;
  quality?: number;
  placeholder?: string;
  blurDataURL?: string;
  unoptimized?: boolean;
}

const Image = React.forwardRef<HTMLImageElement, ImageProps>(function Image(
  { src, fill, priority, sizes, quality: _q, placeholder: _p, blurDataURL: _b, unoptimized: _u, style, loading, className, onLoad, onError, ...rest },
  ref
) {
  const url = typeof src === "string" ? src : src.src;
  const [useFallback, setUseFallback] = React.useState(false);
  React.useEffect(() => {
    setUseFallback(false);
  }, [url]);
  const hasTwin =
    !useFallback &&
    url.startsWith("/images/") &&
    url.endsWith(".webp") &&
    !url.startsWith("/images/hero/") &&
    !url.endsWith("-600.webp");
  const srcSet = hasTwin ? `${url.replace(/\.webp$/, "-600.webp")} 600w, ${url} 1200w` : undefined;
  const fillStyle: React.CSSProperties = fill
    ? { position: "absolute", inset: 0, width: "100%", height: "100%" }
    : {};
  return (
    <img
      ref={ref}
      src={url}
      srcSet={srcSet}
      sizes={hasTwin ? (sizes ?? "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px") : sizes}
      loading={priority ? "eager" : (loading ?? "lazy")}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      onLoad={onLoad}
      onError={(e) => {
        if (hasTwin) {
          setUseFallback(true);
        }
        onError?.(e);
      }}
      className={className}
      style={{ ...fillStyle, ...style }}
      {...rest}
    />
  );
});

export default Image;

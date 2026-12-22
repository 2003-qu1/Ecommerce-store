import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { cn } from '../../utils/format';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  loading?: 'lazy' | 'eager';
}

export function ProductImage({
  src,
  alt,
  className,
  containerClassName,
  loading = 'lazy',
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={cn(
          'flex h-full w-full flex-col items-center justify-center gap-2 bg-linen text-muted-light',
          containerClassName
        )}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="h-7 w-7 opacity-60" />
        <span className="max-w-[80%] truncate text-xs font-medium">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      onError={() => setFailed(true)}
      className={cn('h-full w-full object-cover', className)}
    />
  );
}

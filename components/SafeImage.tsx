'use client';

import { useState } from 'react';
import Image, { ImageProps } from 'next/image';
import { sizedImage } from '@/lib/image-url';

/** `thumb` is the widest size (px) the image is shown at; a smaller file is used when available. */
export default function SafeImage({ thumb, ...props }: ImageProps & { thumb?: number }) {
  const [failed, setFailed] = useState(false);
  const src = thumb && !failed && typeof props.src === 'string' ? sizedImage(props.src, thumb) : props.src;

  return (
    <Image
      {...props}
      src={src}
      unoptimized={failed || props.unoptimized}
      onError={(e) => {
        if (!failed) {
          console.warn(`[SafeImage] Image failed to load, falling back to the original URL:`, props.src);
          setFailed(true);
        }
        if (props.onError) props.onError(e);
      }}
    />
  );
}

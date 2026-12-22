'use client';

import NextLink from 'next/link';
import type { ComponentProps } from 'react';
import { localizePath } from '@/lib/locale';
import { useLang } from './LangProvider';

/** next/link that keeps Thai readers on the /th pages. */
export default function LocalLink({ href, ...rest }: ComponentProps<typeof NextLink>) {
  const { lang } = useLang();
  return <NextLink href={typeof href === 'string' ? localizePath(href, lang) : href} {...rest} />;
}

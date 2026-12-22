import { revalidatePath } from 'next/cache';
import { localizePath } from './locale';

/** Refreshes a storefront page together with its Thai twin. */
export function revalidatePage(path: string) {
  revalidatePath(path);
  const thai = localizePath(path, 'th');
  if (thai !== path) revalidatePath(thai);
}

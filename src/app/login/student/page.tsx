import { redirect } from 'next/navigation';

/**
 * The former Student Login has been replaced by the Parent Portal.
 * Keeping this redirect prevents stale bookmarks or links from breaking.
 */
export default function StudentLoginRedirectPage() {
  redirect('/login/parent');
}

import { useRouter } from 'expo-router';

/** Back, also when the page was opened from a link and there is nothing behind it. */
export function useBack() {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace('/'));
}

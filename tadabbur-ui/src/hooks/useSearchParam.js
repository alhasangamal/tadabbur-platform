import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Fills a page's search box from ?q=, so search results and bookmarks open on their item. */
export default function useSearchParam(setSearchTerm, targetRef) {
  const { key, search } = useLocation();
  useEffect(() => {
    const query = new URLSearchParams(search).get('q');
    if (!query) return undefined;
    setSearchTerm(query);
    const frame = requestAnimationFrame(() => targetRef?.current?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(frame);
    // Only a new visit fills the box; typing in it must not be undone
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

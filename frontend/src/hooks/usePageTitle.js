import { useEffect } from 'react';

/** Sets the browser tab title, e.g. "Job Listings | JobPortal". */
export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | JobPortal` : 'JobPortal';
  }, [title]);
}

import { useEffect } from 'react';

import { BlueprintPage } from './components/BlueprintPage.tsx';

export function App() {
  useEffect(() => {
    const { pathname, search, hash } = window.location;
    if (pathname === '/' || pathname === '/calculator' || pathname.startsWith('/calculator/')) {
      window.history.replaceState(null, '', `/blueprint${search}${hash}`);
    }
  }, []);

  return <BlueprintPage />;
}

import React, { useLayoutEffect } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigationType } from 'react-router-dom';

/**
 * Fades each page in and starts it from the top; going back keeps the browser's own scroll position.
 * Opacity only: a transform here would break the pages' position:fixed dialogs.
 */
export default function PageTransition({ children }) {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return (
    <motion.div key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45 }}>
      {children}
    </motion.div>
  );
}

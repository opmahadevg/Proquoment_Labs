import * as React from "react";

export interface LoadingContextValue {
  isLoading: boolean;
  isRevealStarted: boolean;
  startReveal: () => void;
  completeInitialLoad: () => void;
}

const DEFAULT_LOADING_CONTEXT: LoadingContextValue = {
  isLoading: false,
  isRevealStarted: true,
  startReveal: () => {},
  completeInitialLoad: () => {},
};

const LoadingContext = React.createContext<LoadingContextValue>(DEFAULT_LOADING_CONTEXT);

/**
 * Coordinates the initial 2.0s loading overlay lifecycle with HomePage hero intro timing.
 */
export function LoadingProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRevealStarted, setIsRevealStarted] = React.useState(false);

  const startReveal = React.useCallback(() => {
    setIsRevealStarted(true);
  }, []);

  const completeInitialLoad = React.useCallback(() => {
    setIsRevealStarted(true);
    setIsLoading(false);
  }, []);

  const value = React.useMemo<LoadingContextValue>(
    () => ({
      isLoading,
      isRevealStarted,
      startReveal,
      completeInitialLoad,
    }),
    [isLoading, isRevealStarted, startReveal, completeInitialLoad]
  );

  return <LoadingContext.Provider value={value}>{children}</LoadingContext.Provider>;
}

/**
 * Returns initial loading state; safely defaults to ready outside LoadingProvider.
 */
export function useLoading(): LoadingContextValue {
  return React.useContext(LoadingContext);
}

export default LoadingContext;

import * as React from "react";

const MOBILE_BREAKPOINT = 768;
const TABLET_BREAKPOINT = 1024;
const XS_BREAKPOINT = 375;

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < MOBILE_BREAKPOINT;
    }
    return false;
  });

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };
    mql.addEventListener("change", onChange);
    // Ensure correct initial value
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return isMobile;
}

export function useIsTablet() {
  const [isTablet, setIsTablet] = React.useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const width = window.innerWidth;
      return width >= MOBILE_BREAKPOINT && width < TABLET_BREAKPOINT;
    }
    return false;
  });

  React.useEffect(() => {
    const onChange = () => {
      const width = window.innerWidth;
      setIsTablet(width >= MOBILE_BREAKPOINT && width < TABLET_BREAKPOINT);
    };
    window.addEventListener("resize", onChange);
    onChange();
    return () => window.removeEventListener("resize", onChange);
  }, []);

  return isTablet;
}

export function useIsXs() {
  const [isXs, setIsXs] = React.useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < XS_BREAKPOINT;
    }
    return false;
  });

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${XS_BREAKPOINT - 1}px)`);
    const onChange = () => {
      setIsXs(window.innerWidth < XS_BREAKPOINT);
    };
    mql.addEventListener("change", onChange);
    setIsXs(window.innerWidth < XS_BREAKPOINT);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return isXs;
}

export function useBreakpoint() {
  const getBreakpoint = React.useCallback((): 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' => {
    if (typeof window === 'undefined') return 'lg';
    const width = window.innerWidth;
    if (width < 375) return 'xs';
    if (width < 640) return 'sm';
    if (width < 768) return 'md';
    if (width < 1024) return 'lg';
    if (width < 1280) return 'xl';
    return '2xl';
  }, []);

  const [breakpoint, setBreakpoint] = React.useState<'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'>(() => getBreakpoint());

  React.useEffect(() => {
    const onChange = () => {
      setBreakpoint(getBreakpoint());
    };

    window.addEventListener("resize", onChange);
    onChange();
    return () => window.removeEventListener("resize", onChange);
  }, [getBreakpoint]);

  return breakpoint;
}

export function useWindowSize() {
  const [size, setSize] = React.useState(() => {
    if (typeof window !== 'undefined') {
      return { width: window.innerWidth, height: window.innerHeight };
    }
    return { width: 0, height: 0 };
  });

  React.useEffect(() => {
    const updateSize = () => {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    };
    
    window.addEventListener("resize", updateSize);
    updateSize();
    
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  return size;
}

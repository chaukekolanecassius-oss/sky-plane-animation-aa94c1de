declare module 'react-globe.gl' {
  import { Component } from 'react';
  
  interface GlobeProps {
    ref?: any;
    globeImageUrl?: string;
    bumpImageUrl?: string;
    backgroundImageUrl?: string;
    width?: number;
    height?: number;
    animateIn?: boolean;
    atmosphereColor?: string;
    atmosphereAltitude?: number;
    onGlobeReady?: () => void;
    
    arcsData?: any[];
    arcStartLat?: (d: any) => number;
    arcStartLng?: (d: any) => number;
    arcEndLat?: (d: any) => number;
    arcEndLng?: (d: any) => number;
    arcColor?: (d: any) => any;
    arcStroke?: (d: any) => number;
    arcDashLength?: (d: any) => number;
    arcDashGap?: (d: any) => number;
    arcDashAnimateTime?: (d: any) => number;
    arcAltitudeAutoScale?: number;
    
    pointsData?: any[];
    pointLat?: (d: any) => number;
    pointLng?: (d: any) => number;
    pointColor?: (d: any) => string;
    pointAltitude?: number;
    pointRadius?: (d: any) => number;
    
    labelsData?: any[];
    labelLat?: (d: any) => number;
    labelLng?: (d: any) => number;
    labelText?: (d: any) => string;
    labelColor?: (d: any) => string;
    labelSize?: (d: any) => number;
    labelDotRadius?: number;
    labelAltitude?: number;
    labelResolution?: number;
    
    ringsData?: any[];
    ringLat?: (d: any) => number;
    ringLng?: (d: any) => number;
    ringColor?: (d: any) => any;
    ringMaxRadius?: number;
    ringPropagationSpeed?: number;
    ringRepeatPeriod?: number;
    
    htmlElementsData?: any[];
    htmlLat?: (d: any) => number;
    htmlLng?: (d: any) => number;
    htmlAltitude?: number;
    htmlElement?: (d: any) => HTMLElement;
    
    [key: string]: any;
  }
  
  const Globe: React.ForwardRefExoticComponent<GlobeProps>;
  export default Globe;
}

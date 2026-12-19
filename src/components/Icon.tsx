import React from 'react';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
// Ikon digambar sendiri dengan SVG, jadi tidak bergantung pada font ikon (yang tidak ikut ter-bundle di APK).
export type IconName = 'close' | 'check' | 'mic' | 'camera' | 'image' | 'share' | 'gear';
export function Icon({ name, size = 24, color = '#FFFFFF', stroke = 2.4 }: { name: IconName; size?: number; color?: string; stroke?: number }) {
  const p = { stroke: color, strokeWidth: stroke, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'close' && (<><Line x1="5" y1="5" x2="19" y2="19" {...p} /><Line x1="19" y1="5" x2="5" y2="19" {...p} /></>)}
      {name === 'check' && <Path d="M4 12.5l5 5L20 6.5" {...p} />}
      {name === 'mic' && (<><Rect x="9" y="2.5" width="6" height="12" rx="3" {...p} /><Path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.5 21.5h7" {...p} /></>)}
      {name === 'camera' && (<><Path d="M3 8.5a2 2 0 0 1 2-2h2.5l1.5-2h6l1.5 2H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" {...p} /><Circle cx="12" cy="13" r="3.8" {...p} /></>)}
      {name === 'image' && (<><Rect x="3" y="4.5" width="18" height="15" rx="2.5" {...p} /><Circle cx="9" cy="10" r="1.8" {...p} /><Path d="M3.5 17l5-4.5 4 3.5 3-2.5 5 4" {...p} /></>)}
      {name === 'share' && (<><Circle cx="6" cy="12" r="2.6" {...p} /><Circle cx="18" cy="6" r="2.6" {...p} /><Circle cx="18" cy="18" r="2.6" {...p} /><Path d="M8.3 10.8l7.4-3.6M8.3 13.2l7.4 3.6" {...p} /></>)}
      {name === 'gear' && (<><Circle cx="12" cy="12" r="3.2" {...p} /><Path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1" {...p} /></>)}
    </Svg>
  );
}

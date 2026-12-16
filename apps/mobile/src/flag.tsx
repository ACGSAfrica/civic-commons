import { GlobeIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Polygon, Rect } from 'react-native-svg';

import { useColors } from '@/theme';

// Same flags as apps/web/src/components/Flag.jsx, drawn on a 30x20 grid. Keys match COUNTRIES in lib/civic.

const star = (cx: number, cy: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const d = i % 2 ? r * 0.4 : r;
    return `${(cx + d * Math.cos(a)).toFixed(2)},${(cy + d * Math.sin(a)).toFixed(2)}`;
  }).join(' ');

const hStripes = (...colors: string[]) =>
  colors.map((c, i) => (
    <Rect key={i} y={(20 / colors.length) * i} width="30" height={20 / colors.length} fill={c} />
  ));
const vStripes = (...colors: string[]) =>
  colors.map((c, i) => (
    <Rect key={i} x={(30 / colors.length) * i} width={30 / colors.length} height="20" fill={c} />
  ));

const FLAGS: Record<string, ReactNode> = {
  Ghana: (
    <>
      {hStripes('#CE1126', '#FCD116', '#006B3F')}
      <Polygon points={star(15, 10, 3.2)} fill="#000" />
    </>
  ),
  'DR Congo': (
    <>
      <Rect width="30" height="20" fill="#007FFF" />
      <Polygon points="0,16 24,0 30,0 30,4 6,20 0,20" fill="#F7D618" />
      <Polygon points="0,17.6 26.4,0 30,0 30,2.4 3.6,20 0,20" fill="#CE1021" />
      <Polygon points={star(5.5, 5, 3.4)} fill="#F7D618" />
    </>
  ),
  Zambia: (
    <>
      <Rect width="30" height="20" fill="#198A00" />
      <Rect x="18" y="7" width="4" height="13" fill="#DE2010" />
      <Rect x="22" y="7" width="4" height="13" fill="#000" />
      <Rect x="26" y="7" width="4" height="13" fill="#EF7D00" />
      <Ellipse cx="24" cy="3.6" rx="3.6" ry="1.4" fill="#EF7D00" />
    </>
  ),
  Zimbabwe: (
    <>
      {hStripes('#006400', '#FFD200', '#D40000', '#000', '#D40000', '#FFD200', '#006400')}
      <Polygon points="0,0 12,10 0,20" fill="#000" />
      <Polygon points="0,1.2 10.6,10 0,18.8" fill="#FFFFFF" />
      <Polygon points={star(4.2, 10, 2.4)} fill="#D40000" />
    </>
  ),
  Nigeria: vStripes('#008751', '#FFFFFF', '#008751'),
  Kenya: (
    <>
      <Rect width="30" height="20" fill="#FFFFFF" />
      <Rect width="30" height="6" fill="#000" />
      <Rect y="7" width="30" height="6" fill="#BB0000" />
      <Rect y="14" width="30" height="6" fill="#006600" />
      <Ellipse cx="15" cy="10" rx="2.6" ry="5.6" fill="#000" />
      <Ellipse cx="15" cy="10" rx="1.4" ry="5.2" fill="#BB0000" />
    </>
  ),
  'South Africa': (
    <>
      <Rect width="30" height="10" fill="#E03C31" />
      <Rect y="10" width="30" height="10" fill="#001489" />
      <Path d="M0 0 L12 10 L0 20 M12 10 H30" stroke="#FFFFFF" strokeWidth="7" fill="none" />
      <Path d="M0 0 L12 10 L0 20 M12 10 H30" stroke="#007749" strokeWidth="4" fill="none" />
      <Polygon points="0,3 8.5,10 0,17" fill="#FFB81C" />
      <Polygon points="0,5 6.2,10 0,15" fill="#000" />
    </>
  ),
  Senegal: (
    <>
      {vStripes('#00853F', '#FDEF42', '#E31B23')}
      <Polygon points={star(15, 10, 3)} fill="#00853F" />
    </>
  ),
  "Côte d'Ivoire": vStripes('#F77F00', '#FFFFFF', '#009E60'),
  Tanzania: (
    <>
      <Polygon points="0,0 30,0 0,20" fill="#1EB53A" />
      <Polygon points="30,0 30,20 0,20" fill="#00A3DD" />
      <Path d="M0 20 L30 0" stroke="#FCD116" strokeWidth="8" />
      <Path d="M0 20 L30 0" stroke="#000" strokeWidth="5" />
    </>
  ),
  Uganda: (
    <>
      {hStripes('#000', '#FCDC04', '#D90000', '#000', '#FCDC04', '#D90000')}
      <Circle cx="15" cy="10" r="4.2" fill="#FFFFFF" />
      <Circle cx="15" cy="10" r="1.8" fill="#9CA69C" />
    </>
  ),
  Rwanda: (
    <>
      <Rect width="30" height="10" fill="#00A1DE" />
      <Rect y="10" width="30" height="5" fill="#FAD201" />
      <Rect y="15" width="30" height="5" fill="#20603D" />
      <Circle cx="24" cy="4.6" r="2.4" fill="#FAD201" />
    </>
  ),
  Ethiopia: (
    <>
      {hStripes('#078930', '#FCDD09', '#DA121A')}
      <Circle cx="15" cy="10" r="4.4" fill="#0F47AF" />
      <Polygon points={star(15, 10, 3)} fill="#FCDD09" />
    </>
  ),
  Egypt: (
    <>
      {hStripes('#CE1126', '#FFFFFF', '#000')}
      <Path d="M15 7.6 l1.6 1.4 -0.4 2.6 h-2.4 l-0.4 -2.6 z" fill="#C09300" />
    </>
  ),
  Morocco: (
    <>
      <Rect width="30" height="20" fill="#C1272D" />
      <Polygon
        points={[0, 2, 4, 1, 3].map((i) => star(15, 10.4, 4.6).split(' ')[i * 2]).join(' ')}
        fill="none"
        stroke="#006233"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </>
  ),
};

export function Flag({ country }: { country: string }) {
  const c = useColors();
  return (
    <View style={{ width: 30, height: 20, borderRadius: 2, overflow: 'hidden', alignItems: 'center' }}>
      {FLAGS[country] ? (
        <Svg width={30} height={20} viewBox="0 0 30 20">
          {FLAGS[country]}
        </Svg>
      ) : (
        <HugeiconsIcon icon={GlobeIcon} size={20} color={c.muted} strokeWidth={1.8} />
      )}
    </View>
  );
}

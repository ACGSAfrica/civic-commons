import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

const PINE = '#1B3A2A';
const GREEN = '#0C6E4D';
const MINT = '#93D0A0';
const MARIGOLD = '#E3A92F';
const CORAL = '#E8826B';

// Cut-paper shapes, one arrangement per welcome slide, placed around that slide's portrait.
// Same colours in light and dark mode. Nothing dark goes in the top 60 units, so the status bar is readable.
const art: ReactNode[] = [
  <>
    <Rect width="440" height="535" fill="#FBF1DA" />
    <Circle cx="250" cy="333" r="160" fill="#F6D690" />
    <Path d="M0 76 C 90 66 130 136 90 206 C 60 256 70 296 0 316 Z" fill={MINT} />
    <Path
      d="M506 146 A21 21 0 0 1 496 185 A21 21 0 0 1 467 214 A21 21 0 0 1 428 224 A21 21 0 0 1 389 214 A21 21 0 0 1 360 185 A21 21 0 0 1 350 146 A21 21 0 0 1 360 107 A21 21 0 0 1 389 78 A21 21 0 0 1 428 68 A21 21 0 0 1 467 78 A21 21 0 0 1 496 107 A21 21 0 0 1 506 146 Z"
      fill={GREEN}
    />
    <Path d="M0 535 V400 C 60 380 125 440 130 535 Z" fill={MARIGOLD} />
    <Path d="M440 535 V340 C 350 340 300 430 320 535 Z" fill={PINE} />
  </>,
  <>
    <Rect width="440" height="535" fill="#EAF4EF" />
    <Circle cx="265" cy="345" r="200" fill={MINT} />
    <Path d="M236 0 A204 204 0 0 0 440 204 V0 Z" fill={MARIGOLD} />
    <Path d="M334 0 A106 106 0 0 0 440 106 V0 Z" fill="#FBF1DA" />
    <Path
      d="M16 64 C 80 64 108 94 108 146 C 44 146 16 116 16 64 Z"
      transform="rotate(28 62 105)"
      fill={CORAL}
    />
    <Path d="M0 165 A70 70 0 0 1 0 305 Z" fill={PINE} />
    <Path
      d="M502 300 A20 20 0 0 1 490 336 A20 20 0 0 1 459 359 A20 20 0 0 1 421 359 A20 20 0 0 1 390 336 A20 20 0 0 1 378 300 A20 20 0 0 1 390 264 A20 20 0 0 1 421 241 A20 20 0 0 1 459 241 A20 20 0 0 1 490 264 A20 20 0 0 1 502 300 Z"
      fill={GREEN}
    />
  </>,
  <>
    <Rect width="440" height="535" fill="#FBE6DF" />
    <Path d="M0 72 C 66 62 92 126 62 180 C 42 216 24 232 0 236 Z" fill={CORAL} />
    <Circle cx="440" cy="158" r="78" fill={GREEN} />
    <Path d="M0 535 V372 C 120 290 290 440 440 330 V535 Z" fill={MINT} />
    <Path d="M440 535 V436 C 380 430 330 470 310 535 Z" fill={PINE} />
  </>,
];

export function Backdrop({ slide }: { slide: number }) {
  return (
    <Svg style={StyleSheet.absoluteFill} viewBox="0 0 440 535" preserveAspectRatio="xMidYMin slice">
      {art[slide]}
    </Svg>
  );
}

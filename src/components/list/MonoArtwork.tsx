import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path, Polygon, Rect } from 'react-native-svg';

export interface MonoArtworkProps {
  seed: number;
  size: number;
  borderRadius?: number;
}

/**
 * Artwork geometris monokrom prosedural sesuai seed 1-8 pada prototipe.
 */
export function MonoArtwork({ seed, size, borderRadius = 14 }: MonoArtworkProps) {
  const idx = ((seed - 1) % 8 + 8) % 8;

  return (
    <View style={[styles.wrap, { width: size, height: size, borderRadius }]}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        {idx === 0 && (
          <>
            <Rect width={100} height={100} fill="#18181B" />
            <Circle cx={50} cy={54} r={34} fill="none" stroke="#FAFAFA" strokeOpacity={0.24} strokeWidth={0.8} />
            <Circle cx={50} cy={54} r={22} fill="#FAFAFA" fillOpacity={0.14} />
            <Line x1={0} y1={68} x2={100} y2={68} stroke="#FAFAFA" strokeOpacity={0.4} strokeWidth={0.7} />
          </>
        )}
        {idx === 1 && (
          <>
            <Rect width={100} height={100} fill="#141416" />
            <Line x1={22} y1={0} x2={14} y2={100} stroke="#FAFAFA" strokeOpacity={0.16} strokeWidth={0.8} />
            <Line x1={48} y1={0} x2={40} y2={100} stroke="#FAFAFA" strokeOpacity={0.28} strokeWidth={0.8} />
            <Line x1={74} y1={0} x2={66} y2={100} stroke="#FAFAFA" strokeOpacity={0.14} strokeWidth={0.8} />
            <Circle cx={50} cy={50} r={18} fill="none" stroke="#FAFAFA" strokeOpacity={0.65} strokeWidth={1} />
          </>
        )}
        {idx === 2 && (
          <>
            <Rect width={100} height={100} fill="#0F0F11" />
            <Polygon points="50,16 82,78 18,78" fill="none" stroke="#FAFAFA" strokeOpacity={0.35} strokeWidth={0.9} />
            <Polygon points="50,28 70,68 30,68" fill="#FAFAFA" fillOpacity={0.12} />
          </>
        )}
        {idx === 3 && (
          <>
            <Rect width={100} height={100} fill="#18181B" />
            <Rect x={18} y={24} width={64} height={52} rx={26} fill="none" stroke="#FAFAFA" strokeOpacity={0.3} strokeWidth={1} />
            <Rect x={30} y={36} width={40} height={28} rx={14} fill="#FAFAFA" fillOpacity={0.18} />
          </>
        )}
        {idx === 4 && (
          <>
            <Rect width={100} height={100} fill="#1C1917" />
            <Circle cx={50} cy={50} r={28} fill="none" stroke="#FAFAFA" strokeOpacity={0.22} strokeWidth={6} />
            <Circle cx={50} cy={50} r={14} fill="#FAFAFA" fillOpacity={0.2} />
          </>
        )}
        {idx === 5 && (
          <>
            <Rect width={100} height={100} fill="#121215" />
            <Path d="M0,58 Q25,38 50,58 T100,58" fill="none" stroke="#FAFAFA" strokeOpacity={0.45} strokeWidth={1} />
            <Path d="M0,66 Q25,46 50,66 T100,66" fill="none" stroke="#FAFAFA" strokeOpacity={0.2} strokeWidth={0.8} />
            <Circle cx={72} cy={28} r={7} fill="#FAFAFA" fillOpacity={0.5} />
          </>
        )}
        {idx === 6 && (
          <>
            <Rect width={100} height={100} fill="#161619" />
            <Rect x={20} y={20} width={60} height={60} rx={8} fill="none" stroke="#FAFAFA" strokeOpacity={0.22} strokeWidth={0.8} />
            <Line x1={20} y1={50} x2={80} y2={50} stroke="#FAFAFA" strokeOpacity={0.4} strokeWidth={0.8} />
            <Circle cx={50} cy={50} r={10} fill="#FAFAFA" fillOpacity={0.3} />
          </>
        )}
        {idx === 7 && (
          <>
            <Rect width={100} height={100} fill="#141414" />
            <Circle cx={38} cy={46} r={20} fill="#FAFAFA" fillOpacity={0.14} />
            <Circle cx={62} cy={54} r={20} fill="none" stroke="#FAFAFA" strokeOpacity={0.36} strokeWidth={0.9} />
          </>
        )}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
  },
});

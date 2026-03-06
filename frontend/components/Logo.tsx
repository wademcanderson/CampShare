import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect, Circle, Path, Line } from 'react-native-svg';

interface LogoProps {
  size?: number;
  design?: 'design1' | 'design2' | 'design3' | 'design4' | 'design5';
}

export default function Logo({ size = 64, design = 'design2' }: LogoProps) {
  const renderDesign = () => {
    switch (design) {
      case 'design1': // Classic Camper
        return (
          <Svg width={size} height={size} viewBox="0 0 64 64">
            <Rect x="8" y="24" width="48" height="24" rx="4" fill="#4A90E2"/>
            <Rect x="12" y="28" width="12" height="8" rx="2" fill="#E8F4F8"/>
            <Rect x="28" y="28" width="12" height="8" rx="2" fill="#E8F4F8"/>
            <Rect x="44" y="28" width="8" height="8" rx="2" fill="#E8F4F8"/>
            <Circle cx="18" cy="48" r="6" fill="#2C3E50"/>
            <Circle cx="18" cy="48" r="3" fill="#ECF0F1"/>
            <Circle cx="46" cy="48" r="6" fill="#2C3E50"/>
            <Circle cx="46" cy="48" r="3" fill="#ECF0F1"/>
            <Path d="M 10 24 L 16 16 L 48 16 L 54 24" fill="#357ABD"/>
          </Svg>
        );
      
      case 'design2': // Happy Camper (DEFAULT)
        return (
          <Svg width={size} height={size} viewBox="0 0 64 64">
            <Rect x="8" y="20" width="48" height="28" rx="6" fill="#FF6B6B"/>
            <Rect x="14" y="24" width="36" height="16" rx="3" fill="#FFF5E6"/>
            <Circle cx="24" cy="30" r="2" fill="#2C3E50"/>
            <Circle cx="40" cy="30" r="2" fill="#2C3E50"/>
            <Path d="M 22 36 Q 32 40 42 36" stroke="#2C3E50" strokeWidth="2" fill="none" strokeLinecap="round"/>
            <Circle cx="18" cy="50" r="7" fill="#2C3E50"/>
            <Circle cx="18" cy="50" r="4" fill="#ECF0F1"/>
            <Circle cx="46" cy="50" r="7" fill="#2C3E50"/>
            <Circle cx="46" cy="50" r="4" fill="#ECF0F1"/>
            <Rect x="8" y="20" width="48" height="6" rx="6" fill="#E74C3C"/>
          </Svg>
        );
      
      case 'design3': // Modern Share
        return (
          <Svg width={size} height={size} viewBox="0 0 64 64">
            <Path d="M 12 28 L 16 20 L 48 20 L 52 28 L 52 44 L 12 44 Z" fill="#6C5CE7"/>
            <Rect x="20" y="24" width="10" height="8" rx="1" fill="white"/>
            <Rect x="34" y="24" width="10" height="8" rx="1" fill="white"/>
            <Circle cx="20" cy="46" r="5" fill="#2C3E50"/>
            <Circle cx="44" cy="46" r="5" fill="#2C3E50"/>
            <Circle cx="48" cy="16" r="8" fill="#00D9C0"/>
            <Path d="M 45 16 L 51 16 M 48 13 L 48 19" stroke="white" strokeWidth="2" strokeLinecap="round"/>
          </Svg>
        );
      
      case 'design4': // Adventure Scene
        return (
          <Svg width={size} height={size} viewBox="0 0 64 64">
            <Path d="M 0 40 L 20 20 L 32 30 L 44 20 L 64 40" fill="#95E1D3"/>
            <Rect x="20" y="36" width="24" height="16" rx="3" fill="#F38181"/>
            <Rect x="24" y="40" width="6" height="6" rx="1" fill="#FFF"/>
            <Rect x="34" y="40" width="6" height="6" rx="1" fill="#FFF"/>
            <Circle cx="26" cy="52" r="4" fill="#2C3E50"/>
            <Circle cx="38" cy="52" r="4" fill="#2C3E50"/>
            <Circle cx="10" cy="46" r="4" fill="#38ADA9"/>
            <Circle cx="54" cy="44" r="4" fill="#38ADA9"/>
            <Circle cx="52" cy="16" r="6" fill="#FDCB6E"/>
          </Svg>
        );
      
      case 'design5': // Share Network
        return (
          <Svg width={size} height={size} viewBox="0 0 64 64">
            <Rect x="24" y="28" width="16" height="12" rx="2" fill="#3498DB"/>
            <Circle cx="28" cy="42" r="3" fill="#2C3E50"/>
            <Circle cx="36" cy="42" r="3" fill="#2C3E50"/>
            <Circle cx="16" cy="24" r="8" fill="#E8F5E9" stroke="#4CAF50" strokeWidth="2"/>
            <Circle cx="48" cy="24" r="8" fill="#E8F5E9" stroke="#4CAF50" strokeWidth="2"/>
            <Circle cx="16" cy="40" r="8" fill="#E8F5E9" stroke="#4CAF50" strokeWidth="2"/>
            <Circle cx="48" cy="40" r="8" fill="#E8F5E9" stroke="#4CAF50" strokeWidth="2"/>
            <Line x1="22" y1="28" x2="20" y2="30" stroke="#4CAF50" strokeWidth="1.5"/>
            <Line x1="38" y1="28" x2="44" y2="30" stroke="#4CAF50" strokeWidth="1.5"/>
          </Svg>
        );
    }
  };

  return <View style={styles.container}>{renderDesign()}</View>;
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

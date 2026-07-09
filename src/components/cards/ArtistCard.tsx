import React, { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { COLORS } from '../../theme';
import { COUNTRY_MAP } from '../../constants/countries';

interface ArtistCardProps {
  name: string;
  image?: string;
  type?: string;
  country?: string;
  disambiguation?: string;
  onPress?: () => void;
  variant?: 'horizontal' | 'grid';
}

const getInitials = (name: string) => {
  if (!name) return '??';
  return name
    .split(' ')
    .filter(Boolean)
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

const ArtistCard = memo(({ name, image, type, country, disambiguation, onPress, variant = 'grid' }: ArtistCardProps) => {
  const isHorizontal = variant === 'horizontal';
  const countryInfo = country ? COUNTRY_MAP[country] : null;

  return (
    <TouchableOpacity
      style={[styles.container, isHorizontal ? styles.horizontalContainer : styles.gridContainer]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.imageContainer}>
        {image ? (
          <Image source={{ uri: image }} style={[styles.image, isHorizontal ? styles.horizontalImage : styles.gridImage]} />
        ) : (
          <View style={[styles.image, isHorizontal ? styles.horizontalImage : styles.gridImage, styles.placeholder]}>
            <Text style={[styles.initials, isHorizontal ? styles.horizontalInitials : styles.gridInitials]}>
              {getInitials(name)}
            </Text>
          </View>
        )}
      </View>
      <View style={isHorizontal ? styles.textContainer : styles.gridTextContainer}>
        <Text style={[styles.name, isHorizontal ? styles.horizontalName : styles.gridName]} numberOfLines={1}>
          {name}
        </Text>
        {isHorizontal && (
          <View style={styles.infoContainer}>
            <Text style={styles.infoText} numberOfLines={1}>
              {[type, countryInfo ? `${countryInfo.flag} ${countryInfo.name}` : country].filter(Boolean).join(' • ')}
            </Text>
            {disambiguation && (
              <Text style={styles.disambiguation} numberOfLines={1}>
                {disambiguation}
              </Text>
            )}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  container: {
    // base container
  },
  gridContainer: {
    width: 100,
    marginRight: 16,
    alignItems: 'center',
  },
  horizontalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    width: '100%',
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    backgroundColor: COLORS.card,
  },
  gridImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  horizontalImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  placeholder: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '40',
    borderWidth: 1,
    borderColor: COLORS.primary + '60',
  },
  initials: {
    color: COLORS.text,
    fontWeight: 'bold',
  },
  gridInitials: {
    fontSize: 32,
  },
  horizontalInitials: {
    fontSize: 20,
  },
  textContainer: {
    marginLeft: 16,
    flex: 1,
  },
  gridTextContainer: {
    alignItems: 'center',
    marginTop: 8,
    width: 100,
  },
  name: {
    color: COLORS.text,
    fontWeight: '600',
  },
  gridName: {
    fontSize: 14,
    textAlign: 'center',
  },
  horizontalName: {
    fontSize: 16,
    textAlign: 'left',
  },
  infoContainer: {
    marginTop: 2,
  },
  infoText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  disambiguation: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontStyle: 'italic',
    marginTop: 2,
  },
});

export default ArtistCard;

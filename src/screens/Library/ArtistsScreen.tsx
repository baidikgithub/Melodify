import React, { useEffect, useCallback, useMemo, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  SafeAreaView,
  RefreshControl,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
  Animated as RNAnimated,
} from 'react-native';
import { useArtistStore } from '../../store/useArtistStore';
import ArtistCard from '../../components/cards/ArtistCard';
import { COLORS } from '../../theme';
import Skeleton from '../../components/common/Skeleton';
import { ChevronLeft, RefreshCcw, AlertCircle, Filter, Search, X } from 'lucide-react-native';
import { COUNTRIES } from '../../constants/countries';

const ARTIST_ITEM_HEIGHT = 80;

const FilterChip = ({ label, flag, active, onPress }: any) => {
  const scaleAnim = useRef(new RNAnimated.Value(1)).current;

  const handlePress = () => {
    RNAnimated.sequence([
      RNAnimated.timing(scaleAnim, { toValue: 0.95, duration: 100, useNativeDriver: true }),
      RNAnimated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
    onPress();
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.8}>
      <RNAnimated.View
        style={[
          styles.chip,
          active && styles.activeChip,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <Text style={styles.chipFlag}>{flag}</Text>
        <Text style={[styles.chipLabel, active && styles.activeChipLabel]}>{label}</Text>
      </RNAnimated.View>
    </TouchableOpacity>
  );
};

const ArtistsScreen = ({ navigation }: any) => {
  const {
    artists,
    isLoading,
    isLoadingMore,
    error,
    fetchArtists,
    hasMore,
    selectedCountry,
    setSelectedCountry,
  } = useArtistStore();

  const [isFilterModalVisible, setFilterModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchArtists(true);
  }, []);

  const filteredArtists = useMemo(() => {
    if (!selectedCountry) return artists;
    return artists.filter((a) => a.country === selectedCountry);
  }, [artists, selectedCountry]);

  const handleRefresh = useCallback(() => {
    fetchArtists(true);
  }, [fetchArtists]);

  const handleLoadMore = useCallback(() => {
    if (!isLoading && !isLoadingMore && hasMore) {
      fetchArtists(false);
    }
  }, [isLoading, isLoadingMore, hasMore, fetchArtists]);

  const renderItem = useCallback(({ item }: any) => (
    <ArtistCard
      name={item.name}
      type={item.type}
      country={item.country}
      disambiguation={item.disambiguation}
      variant="horizontal"
      onPress={() => {}}
    />
  ), []);

  const keyExtractor = useCallback((item: any) => item.id, []);

  const getItemLayout = useCallback((_: any, index: number) => ({
    length: ARTIST_ITEM_HEIGHT,
    offset: ARTIST_ITEM_HEIGHT * index,
    index,
  }), []);

  const renderFooter = useCallback(() => {
    if (!isLoadingMore) return <View style={styles.footerPadding} />;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator color={COLORS.primary} size="small" />
      </View>
    );
  }, [isLoadingMore]);

  const renderEmpty = useCallback(() => {
    if (isLoading) {
      return (
        <View style={styles.skeletonContainer}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <View key={i} style={styles.skeletonItem}>
              <Skeleton width={60} height={60} borderRadius={30} />
              <View style={styles.skeletonTextContainer}>
                <Skeleton width="60%" height={20} borderRadius={4} />
                <Skeleton width="40%" height={14} borderRadius={4} style={{ marginTop: 8 }} />
              </View>
            </View>
          ))}
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.errorContainer}>
          <AlertCircle color={COLORS.secondary} size={48} />
          <Text style={styles.errorTitle}>Oops! Something went wrong</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => fetchArtists(true)}>
            <RefreshCcw color={COLORS.white} size={20} />
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (selectedCountry && filteredArtists.length === 0) {
        return (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {isLoadingMore
                  ? `Searching for artists from this country...`
                  : `No artists found from this country.`}
              </Text>
              {hasMore && isLoadingMore && (
                  <ActivityIndicator color={COLORS.primary} style={{marginTop: 20}} />
              )}
            </View>
          );
    }

    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No artists found.</Text>
      </View>
    );
  }, [isLoading, error, fetchArtists, selectedCountry, filteredArtists.length, hasMore, isLoadingMore]);

  const filteredCountries = useMemo(() => {
    return COUNTRIES.filter(c =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <ChevronLeft color={COLORS.text} size={28} />
            </TouchableOpacity>
            <Text style={styles.title}>Artists</Text>
            <TouchableOpacity
                style={styles.filterIcon}
                onPress={() => setFilterModalVisible(true)}
            >
                <Filter color={COLORS.text} size={24} />
            </TouchableOpacity>
        </View>

        <View>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterBar}
            >
                {COUNTRIES.slice(0, 10).map((c) => (
                    <FilterChip
                        key={c.id}
                        label={c.name}
                        flag={c.flag}
                        active={selectedCountry === c.code}
                        onPress={() => setSelectedCountry(c.code)}
                    />
                ))}
            </ScrollView>
        </View>
      </View>

      <FlatList
        data={filteredArtists}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
        getItemLayout={getItemLayout}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews={true}
        contentContainerStyle={styles.listContent}
      />

      <Modal
        visible={isFilterModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Select Country</Text>
                    <TouchableOpacity onPress={() => setFilterModalVisible(false)}>
                        <X color={COLORS.text} size={24} />
                    </TouchableOpacity>
                </View>

                <View style={styles.searchBar}>
                    <Search color={COLORS.textSecondary} size={20} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search countries..."
                        placeholderTextColor={COLORS.textSecondary}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>

                <FlatList
                    data={filteredCountries}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={[
                                styles.countryItem,
                                selectedCountry === item.code && styles.activeCountryItem
                            ]}
                            onPress={() => {
                                setSelectedCountry(item.code);
                                setFilterModalVisible(false);
                            }}
                        >
                            <Text style={styles.countryFlag}>{item.flag}</Text>
                            <Text style={[
                                styles.countryName,
                                selectedCountry === item.code && styles.activeCountryName
                            ]}>
                                {item.name}
                            </Text>
                            {selectedCountry === item.code && (
                                <View style={styles.activeIndicator} />
                            )}
                        </TouchableOpacity>
                    )}
                />
            </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingTop: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  backButton: {
    marginRight: 16,
  },
  title: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: 'bold',
    flex: 1,
  },
  filterIcon: {
    padding: 8,
    backgroundColor: COLORS.card,
    borderRadius: 12,
  },
  filterBar: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginRight: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  activeChip: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipFlag: {
    fontSize: 16,
    marginRight: 6,
  },
  chipLabel: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },
  activeChipLabel: {
    color: COLORS.white,
  },
  listContent: {
    paddingBottom: 20,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  footerPadding: {
    height: 20,
  },
  skeletonContainer: {
    padding: 16,
  },
  skeletonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  skeletonTextContainer: {
    marginLeft: 16,
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginTop: 100,
  },
  errorTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 20,
  },
  errorText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
  },
  retryButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
    paddingHorizontal: 40,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    height: '80%',
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: 'bold',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    height: 48,
    color: COLORS.text,
    marginLeft: 10,
    fontSize: 16,
  },
  countryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  activeCountryItem: {
    backgroundColor: 'rgba(124, 58, 237, 0.1)',
    marginHorizontal: -24,
    paddingHorizontal: 24,
  },
  countryFlag: {
    fontSize: 24,
    marginRight: 16,
  },
  countryName: {
    color: COLORS.textSecondary,
    fontSize: 18,
    flex: 1,
  },
  activeCountryName: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  activeIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
});

export default ArtistsScreen;

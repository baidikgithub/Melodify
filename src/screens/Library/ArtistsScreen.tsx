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
  Modal,
  TextInput,
  Animated as RNAnimated,
  Platform,
} from 'react-native';
import { useArtistStore } from '../../store/useArtistStore';
import ArtistCard from '../../components/cards/ArtistCard';
import { COLORS } from '../../theme';
import Skeleton from '../../components/common/Skeleton';
import { ChevronLeft, RefreshCcw, AlertCircle, Search, X, ChevronDown, Check } from 'lucide-react-native';
import { COUNTRIES } from '../../constants/countries';

const ARTIST_ITEM_HEIGHT = 80;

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
    searchQuery,
    setSearchQuery,
  } = useArtistStore();

  const [isDropdownVisible, setDropdownVisible] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');

  useEffect(() => {
    fetchArtists(true);
  }, []);

  const filteredArtists = useMemo(() => {
    return artists.filter((a) => {
      const matchesCountry = !selectedCountry || a.country === selectedCountry;
      const matchesSearch = !searchQuery || a.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCountry && matchesSearch;
    });
  }, [artists, selectedCountry, searchQuery]);

  const selectedCountryLabel = useMemo(() => {
    if (!selectedCountry) return 'All Countries';
    const country = COUNTRIES.find(c => c.code === selectedCountry);
    return country ? `${country.flag} ${country.name}` : 'All Countries';
  }, [selectedCountry]);

  const filteredCountries = useMemo(() => {
    return COUNTRIES.filter(c =>
      c.name.toLowerCase().includes(countrySearch.toLowerCase())
    );
  }, [countrySearch]);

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

    const message = searchQuery || selectedCountry
      ? "No artists match your search or filter."
      : "No artists found.";

    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>{message}</Text>
        {hasMore && isLoadingMore && (
            <ActivityIndicator color={COLORS.primary} style={{marginTop: 20}} />
        )}
      </View>
    );
  }, [isLoading, error, fetchArtists, selectedCountry, searchQuery, hasMore, isLoadingMore]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <ChevronLeft color={COLORS.text} size={28} />
          </TouchableOpacity>
          <Text style={styles.title}>Artists</Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBarContainer}>
          <View style={styles.searchBar}>
            <Search color={COLORS.textSecondary} size={20} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search artists..."
              placeholderTextColor={COLORS.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
              clearButtonMode="while-editing"
            />
            {searchQuery !== '' && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <X color={COLORS.textSecondary} size={18} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Country Dropdown Selector */}
        <TouchableOpacity
          style={styles.dropdownTrigger}
          onPress={() => setDropdownVisible(true)}
          activeOpacity={0.7}
        >
          <View style={styles.dropdownContent}>
            <Text style={styles.dropdownText}>{selectedCountryLabel}</Text>
            <ChevronDown color={COLORS.textSecondary} size={20} />
          </View>
        </TouchableOpacity>
      </View>

      {/* Artist List */}
      <FlatList
        data={filteredArtists}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={() => (
          isLoadingMore ? (
            <View style={styles.footerLoader}>
              <ActivityIndicator color={COLORS.primary} size="small" />
            </View>
          ) : <View style={{ height: 20 }} />
        )}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
        removeClippedSubviews={Platform.OS === 'android'}
        contentContainerStyle={styles.listContent}
      />

      {/* Country Selection Modal (Dropdown) */}
      <Modal
        visible={isDropdownVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setDropdownVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setDropdownVisible(false)}
        >
          <View style={styles.dropdownModal}>
            <View style={styles.dropdownSearchContainer}>
              <Search color={COLORS.textSecondary} size={16} />
              <TextInput
                style={styles.dropdownSearchInput}
                placeholder="Filter countries..."
                placeholderTextColor={COLORS.textSecondary}
                value={countrySearch}
                onChangeText={setCountrySearch}
                autoFocus
              />
            </View>
            <FlatList
              data={filteredCountries}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.countryOption}
                  onPress={() => {
                    setSelectedCountry(item.code);
                    setDropdownVisible(false);
                    setCountrySearch('');
                  }}
                >
                  <Text style={styles.countryOptionText}>{item.flag} {item.name}</Text>
                  {selectedCountry === item.code && (
                    <Check color={COLORS.primary} size={18} />
                  )}
                </TouchableOpacity>
              )}
              style={styles.countryList}
            />
          </View>
        </TouchableOpacity>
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
    paddingTop: 10,
    paddingHorizontal: 20,
    backgroundColor: COLORS.background,
    zIndex: 10,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    marginRight: 16,
  },
  title: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: 'bold',
  },
  searchBarContainer: {
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    marginLeft: 10,
    fontSize: 16,
  },
  dropdownTrigger: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  dropdownContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '500',
  },
  listContent: {
    paddingBottom: 20,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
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
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginTop: 60,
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
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dropdownModal: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    width: '100%',
    maxHeight: '60%',
    padding: 16,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  dropdownSearchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 12,
    height: 40,
  },
  dropdownSearchInput: {
    flex: 1,
    color: COLORS.text,
    marginLeft: 8,
    fontSize: 14,
  },
  countryList: {
    marginTop: 4,
  },
  countryOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  countryOptionText: {
    color: COLORS.text,
    fontSize: 16,
  },
});

export default ArtistsScreen;

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../utils/api';
import { RV_TYPES, HIRE_TYPES } from '../../utils/constants';
import { format } from 'date-fns';

export default function SearchScreen() {
  const [location, setLocation] = useState('');
  const [numPeople, setNumPeople] = useState('');
  const [selectedRvType, setSelectedRvType] = useState('');
  const [selectedHireTypes, setSelectedHireTypes] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Load all listings on mount
    loadAllListings();
  }, []);

  const loadAllListings = async () => {
    setLoading(true);
    try {
      const response = await api.get('/listings');
      setResults(response.data);
      setSearched(true);
    } catch (error) {
      console.error('Error loading listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    try {
      const filters: any = {};
      if (location) filters.location = location;
      if (numPeople) filters.num_people = parseInt(numPeople);
      if (selectedRvType) filters.rv_type = selectedRvType;
      if (selectedHireTypes.length > 0) filters.hire_types = selectedHireTypes;
      if (minPrice) filters.min_price = parseFloat(minPrice);
      if (maxPrice) filters.max_price = parseFloat(maxPrice);

      const response = await api.post('/listings/search', filters);
      setResults(response.data);
      setSearched(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to search listings');
    } finally {
      setLoading(false);
    }
  };

  const toggleHireType = (type: string) => {
    if (selectedHireTypes.includes(type)) {
      setSelectedHireTypes(selectedHireTypes.filter((t) => t !== type));
    } else {
      setSelectedHireTypes([...selectedHireTypes, type]);
    }
  };

  const handleReset = () => {
    setLocation('');
    setNumPeople('');
    setSelectedRvType('');
    setSelectedHireTypes([]);
    setMinPrice('');
    setMaxPrice('');
    loadAllListings();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Find Your Perfect Caravan</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* Search Form */}
        <View style={styles.searchCard}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Location</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="location-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Where do you need the caravan?"
                value={location}
                onChangeText={setLocation}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Number of People</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="people-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="How many people?"
                value={numPeople}
                onChangeText={setNumPeople}
                keyboardType="number-pad"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>RV/Caravan Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScrollView}>
              <TouchableOpacity
                style={[styles.chip, !selectedRvType && styles.chipActive]}
                onPress={() => setSelectedRvType('')}
              >
                <Text style={[styles.chipText, !selectedRvType && styles.chipTextActive]}>All Types</Text>
              </TouchableOpacity>
              {RV_TYPES.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.chip, selectedRvType === type && styles.chipActive]}
                  onPress={() => setSelectedRvType(type)}
                >
                  <Text style={[styles.chipText, selectedRvType === type && styles.chipTextActive]}>{type}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Hire Type</Text>
            <View style={styles.hireTypeContainer}>
              {HIRE_TYPES.map((type) => (
                <TouchableOpacity
                  key={type.value}
                  style={[
                    styles.hireTypeChip,
                    selectedHireTypes.includes(type.value) && styles.hireTypeChipActive,
                  ]}
                  onPress={() => toggleHireType(type.value)}
                >
                  <Text
                    style={[
                      styles.hireTypeText,
                      selectedHireTypes.includes(type.value) && styles.hireTypeTextActive,
                    ]}
                  >
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Price Range (per day)</Text>
            <View style={styles.priceRow}>
              <View style={[styles.inputContainer, styles.priceInput]}>
                <Text style={styles.currencySymbol}>$</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Min"
                  value={minPrice}
                  onChangeText={setMinPrice}
                  keyboardType="decimal-pad"
                />
              </View>
              <Text style={styles.priceSeparator}>-</Text>
              <View style={[styles.inputContainer, styles.priceInput]}>
                <Text style={styles.currencySymbol}>$</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Max"
                  value={maxPrice}
                  onChangeText={setMaxPrice}
                  keyboardType="decimal-pad"
                />
              </View>
            </View>
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
              <Text style={styles.resetButtonText}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.searchButton} onPress={handleSearch} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.searchButtonText}>Search</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Results */}
        {searched && (
          <View style={styles.resultsSection}>
            <Text style={styles.resultsTitle}>
              {results.length} {results.length === 1 ? 'Caravan' : 'Caravans'} Available
            </Text>

            {results.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="search-outline" size={64} color="#CCC" />
                <Text style={styles.emptyText}>No caravans found</Text>
                <Text style={styles.emptySubtext}>Try adjusting your search filters</Text>
              </View>
            ) : (
              results.map((listing) => (
                <TouchableOpacity
                  key={listing.id}
                  style={styles.listingCard}
                  onPress={() => router.push(`/(tabs)/listing-detail?id=${listing.id}`)}
                >
                  {listing.images && listing.images.length > 0 ? (
                    <View style={styles.listingImage}>
                      <Ionicons name="image" size={48} color="#CCC" />
                    </View>
                  ) : (
                    <View style={styles.listingImagePlaceholder}>
                      <Ionicons name="car-sport" size={48} color="#CCC" />
                    </View>
                  )}

                  <View style={styles.listingInfo}>
                    <Text style={styles.listingTitle}>{listing.title}</Text>
                    <View style={styles.listingMeta}>
                      <Ionicons name="location" size={14} color="#666" />
                      <Text style={styles.listingLocation}>{listing.location}</Text>
                    </View>
                    <Text style={styles.listingType}>{listing.rv_type}</Text>
                    <View style={styles.listingFooter}>
                      <View>
                        <Text style={styles.listingPrice}>${listing.price_per_day}</Text>
                        <Text style={styles.listingPriceLabel}>per day</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={20} color="#007AFF" />
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  content: {
    flex: 1,
  },
  searchCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: '#1A1A1A',
  },
  chipScrollView: {
    marginHorizontal: -4,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#F8F9FA',
    borderRadius: 20,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  chipActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  hireTypeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  hireTypeChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    margin: 4,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  hireTypeChipActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  hireTypeText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#666',
  },
  hireTypeTextActive: {
    color: '#FFFFFF',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceInput: {
    flex: 1,
  },
  currencySymbol: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginRight: 4,
  },
  priceSeparator: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginHorizontal: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  resetButton: {
    flex: 1,
    height: 48,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  searchButton: {
    flex: 2,
    height: 48,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  resultsSection: {
    padding: 16,
    paddingTop: 0,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 16,
  },
  listingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  listingImage: {
    height: 200,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  listingImagePlaceholder: {
    height: 200,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  listingInfo: {
    padding: 16,
  },
  listingTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  listingMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  listingLocation: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  listingType: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  listingFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  listingPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  listingPriceLabel: {
    fontSize: 12,
    color: '#666',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
});

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import api from '../../utils/api';
import { RV_TYPES, HIRE_TYPES } from '../../utils/constants';

export default function EditListingScreen() {
  const { id } = useLocalSearchParams();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [rvType, setRvType] = useState('');
  const [hireTypes, setHireTypes] = useState<string[]>([]);
  const [maxPeople, setMaxPeople] = useState('');
  const [amenities, setAmenities] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (id) {
      loadListing();
    }
  }, [id]);

  const loadListing = async () => {
    try {
      const response = await api.get(`/listings/${id}`);
      const listing = response.data;
      setTitle(listing.title);
      setDescription(listing.description);
      setPrice(listing.price_per_day.toString());
      setLocation(listing.location);
      setRvType(listing.rv_type);
      setHireTypes(listing.hire_types);
      setMaxPeople(listing.max_people.toString());
      setAmenities(listing.amenities || '');
      setImages(listing.images || []);
    } catch (error) {
      Alert.alert('Error', 'Failed to load listing');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const pickImages = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'We need camera roll permissions to upload images');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets) {
      const base64Images = result.assets
        .filter((asset) => asset.base64)
        .map((asset) => asset.base64 as string);
      setImages([...images, ...base64Images]);
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const toggleHireType = (type: string) => {
    if (hireTypes.includes(type)) {
      setHireTypes(hireTypes.filter((t) => t !== type));
    } else {
      setHireTypes([...hireTypes, type]);
    }
  };

  const handleSubmit = async () => {
    if (!title || !description || !price || !location || !rvType || !maxPeople || hireTypes.length === 0) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setSaving(true);
    try {
      const listingData = {
        title,
        description,
        price_per_day: parseFloat(price),
        location,
        rv_type: rvType,
        hire_types: hireTypes,
        max_people: parseInt(maxPeople),
        amenities: amenities || undefined,
        images,
      };

      await api.put(`/listings/${id}`, listingData);
      Alert.alert('Success', 'Listing updated successfully!');
      router.back();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to update listing');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Listing</Text>
        <View style={styles.backButton} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView style={styles.content}>
          <View style={styles.form}>
            <Text style={styles.label}>
              Title <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Luxury Family Caravan"
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.label}>
              Description <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Describe your caravan..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
            />

            <Text style={styles.label}>
              Price Per Day ($) <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., 150"
              value={price}
              onChangeText={setPrice}
              keyboardType="decimal-pad"
            />

            <Text style={styles.label}>
              Location <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Sydney, NSW"
              value={location}
              onChangeText={setLocation}
            />

            <Text style={styles.label}>
              RV/Caravan Type <Text style={styles.required}>*</Text>
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScrollView}>
              {RV_TYPES.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.chip, rvType === type && styles.chipActive]}
                  onPress={() => setRvType(type)}
                >
                  <Text style={[styles.chipText, rvType === type && styles.chipTextActive]}>{type}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.label}>
              Hire Types <Text style={styles.required}>*</Text>
            </Text>
            <View style={styles.hireTypeContainer}>
              {HIRE_TYPES.map((type) => (
                <TouchableOpacity
                  key={type.value}
                  style={[styles.hireTypeChip, hireTypes.includes(type.value) && styles.hireTypeChipActive]}
                  onPress={() => toggleHireType(type.value)}
                >
                  <Text
                    style={[
                      styles.hireTypeText,
                      hireTypes.includes(type.value) && styles.hireTypeTextActive,
                    ]}
                  >
                    {type.label}
                  </Text>
                  <Text style={styles.hireTypeDescription}>{type.description}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>
              Maximum People <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., 4"
              value={maxPeople}
              onChangeText={setMaxPeople}
              keyboardType="number-pad"
            />

            <Text style={styles.label}>Amenities (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="e.g., Air conditioning, WiFi, Kitchen, Bathroom..."
              value={amenities}
              onChangeText={setAmenities}
              multiline
              numberOfLines={3}
            />

            <Text style={styles.label}>Images</Text>
            <TouchableOpacity style={styles.imagePickerButton} onPress={pickImages}>
              <Ionicons name="images-outline" size={24} color="#007AFF" />
              <Text style={styles.imagePickerText}>Add Images</Text>
            </TouchableOpacity>

            {images.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imagePreviewContainer}>
                {images.map((image, index) => (
                  <View key={index} style={styles.imagePreview}>
                    <Image source={{ uri: `data:image/jpeg;base64,${image}` }} style={styles.previewImage} />
                    <TouchableOpacity
                      style={styles.removeImageButton}
                      onPress={() => removeImage(index)}
                    >
                      <Ionicons name="close-circle" size={24} color="#FF3B30" />
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
            )}

            <TouchableOpacity
              style={[styles.submitButton, saving && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitButtonText}>Update Listing</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  form: {
    padding: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
    marginTop: 12,
  },
  required: {
    color: '#FF3B30',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    color: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  chipScrollView: {
    marginHorizontal: -4,
    marginBottom: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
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
    marginBottom: 8,
  },
  hireTypeChip: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  hireTypeChipActive: {
    backgroundColor: '#E3F2FD',
    borderColor: '#007AFF',
  },
  hireTypeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  hireTypeTextActive: {
    color: '#007AFF',
  },
  hireTypeDescription: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  imagePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
  },
  imagePickerText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
    marginLeft: 8,
  },
  imagePreviewContainer: {
    marginTop: 12,
    marginBottom: 8,
  },
  imagePreview: {
    width: 100,
    height: 100,
    marginRight: 12,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  removeImageButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  submitButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 32,
  },
  submitButtonDisabled: {
    backgroundColor: '#99CCFF',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});

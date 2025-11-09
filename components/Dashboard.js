import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, Linking, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Card } from 'react-native-paper';
import ProfileDetailsModal from './ProfileDetailsModal';

export default function Dashboard({ title, profiles }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const filteredProfiles = profiles.filter(
    (profile) =>
      profile.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      profile.organToDonate?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      profile.organNeeded?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      profile.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      profile.bloodGroup?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCall = (phoneNumber) => {
    if (phoneNumber) {
      Linking.openURL(`tel:${phoneNumber}`);
    }
  };

  const handleProfileClick = (profile) => {
    setSelectedProfile(profile);
    setIsModalVisible(true);
  };

  const closeModal = () => {
    setIsModalVisible(false);
    setTimeout(() => setSelectedProfile(null), 300);
  };

  const renderProfile = ({ item }) => {
    const isDonor = !!item.organToDonate;
    
    return (
      <TouchableOpacity onPress={() => handleProfileClick(item)} activeOpacity={0.7}>
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.cardHeader}>
              <View style={styles.avatarContainer}>
                <Ionicons 
                  name={isDonor ? "gift" : "medical"} 
                  size={30} 
                  color={isDonor ? "#667eea" : "#f093fb"} 
                />
              </View>
              <View style={styles.headerInfo}>
                <Text style={styles.name}>{item.name}</Text>
                <View style={styles.badgeContainer}>
                  <View style={[styles.badge, isDonor ? styles.donorBadge : styles.receiverBadge]}>
                    <Text style={styles.badgeText}>{isDonor ? 'Donor' : 'Receiver'}</Text>
                  </View>
                </View>
              </View>
              <Ionicons name="chevron-forward-circle" size={28} color="#ccc" />
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Ionicons name="calendar-outline" size={16} color="#666" />
              <Text style={styles.infoLabel}>Age:</Text>
              <Text style={styles.infoValue}>{item.age} years</Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="water-outline" size={16} color="#666" />
              <Text style={styles.infoLabel}>Blood Group:</Text>
              <Text style={styles.infoValue}>{item.bloodGroup}</Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={16} color="#666" />
              <Text style={styles.infoLabel}>Location:</Text>
              <Text style={styles.infoValue}>{item.location}</Text>
            </View>

            {item.organToDonate && (
              <View style={[styles.infoRow, styles.organRow]}>
                <Ionicons name="medkit-outline" size={16} color="#667eea" />
                <Text style={styles.infoLabel}>Organ to Donate:</Text>
                <Text style={[styles.infoValue, styles.organText]}>{item.organToDonate}</Text>
              </View>
            )}

            {item.organNeeded && (
              <View style={[styles.infoRow, styles.organRow]}>
                <Ionicons name="medkit-outline" size={16} color="#f093fb" />
                <Text style={styles.infoLabel}>Organ Needed:</Text>
                <Text style={[styles.infoValue, styles.organText]}>{item.organNeeded}</Text>
              </View>
            )}

            {/* Quick Contact Button */}
            {item.phone && (
              <View style={styles.contactSection}>
                <View style={styles.divider} />
                
                <TouchableOpacity 
                  style={styles.contactButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    handleCall(item.phone);
                  }}
                >
                  <View style={styles.contactButtonContent}>
                    <Ionicons name="call" size={20} color="#fff" />
                    <Text style={styles.contactButtonText}>{item.phone}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#fff" />
                </TouchableOpacity>
              </View>
            )}

            {/* Tap to view hint */}
            <View style={styles.tapHint}>
              <Ionicons name="hand-left-outline" size={14} color="#999" />
              <Text style={styles.tapHintText}>Tap to view full details</Text>
            </View>
          </Card.Content>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <LinearGradient colors={['#667eea', '#764ba2', '#f093fb']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.statsContainer}>
          <Text style={styles.statsText}>{filteredProfiles.length} Profile{filteredProfiles.length !== 1 ? 's' : ''}</Text>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={20} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, organ, location, or blood group..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#999"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
            <Ionicons name="close-circle" size={20} color="#999" />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filteredProfiles}
        renderItem={renderProfile}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="file-tray-outline" size={80} color="rgba(255,255,255,0.5)" />
            <Text style={styles.emptyTitle}>No Profiles Found</Text>
            <Text style={styles.emptyText}>
              {searchQuery ? 'Try adjusting your search criteria' : 'No profiles available yet'}
            </Text>
          </View>
        }
      />

      {/* Profile Details Modal */}
      <ProfileDetailsModal
        isVisible={isModalVisible}
        onClose={closeModal}
        profile={selectedProfile}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    paddingTop: 50,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    alignItems: 'center',
  },
  backButton: {
    position: 'absolute',
    left: 20,
    top: 0,
    padding: 5,
  },
  title: { 
    fontSize: 26, 
    fontWeight: 'bold', 
    color: 'white', 
    textAlign: 'center',
  },
  statsContainer: {
    marginTop: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 20,
  },
  statsText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    marginHorizontal: 20,
    marginBottom: 15,
    borderRadius: 15,
    paddingHorizontal: 15,
    elevation: 3,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: { 
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  clearButton: {
    padding: 5,
  },
  card: { 
    marginHorizontal: 20,
    marginBottom: 15, 
    borderRadius: 15, 
    elevation: 4,
    backgroundColor: 'white',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  headerInfo: {
    flex: 1,
  },
  name: { 
    fontSize: 20, 
    fontWeight: 'bold', 
    color: '#333',
    marginBottom: 5,
  },
  badgeContainer: {
    flexDirection: 'row',
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  donorBadge: {
    backgroundColor: '#e7eafd',
  },
  receiverBadge: {
    backgroundColor: '#fdeaf3',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#667eea',
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    marginRight: 6,
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  organRow: {
    backgroundColor: '#f8f9fa',
    padding: 10,
    borderRadius: 8,
    marginTop: 5,
  },
  organText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#667eea',
  },
  contactSection: {
    marginTop: 15,
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#667eea',
    padding: 10,
    borderRadius: 8,
  },
  contactButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactButtonText: {
    fontSize: 16,
    color: '#fff',
    marginLeft: 10,
  },
  list: { 
    paddingBottom: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 20,
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },
  tapHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  tapHintText: {
    fontSize: 12,
    color: '#999',
    marginLeft: 5,
    fontStyle: 'italic',
  },
});
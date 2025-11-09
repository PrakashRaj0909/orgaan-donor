import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Modal from 'react-native-modal';

export default function ProfileDetailsModal({ isVisible, onClose, profile }) {
  if (!profile) return null;

  const isDonor = !!profile.organToDonate;

  const handleCall = () => {
    if (profile.phone) {
      Linking.openURL(`tel:${profile.phone}`);
    }
  };

  const handleEmail = () => {
    if (profile.email) {
      Linking.openURL(`mailto:${profile.email}`);
    }
  };

  return (
    <Modal 
      isVisible={isVisible} 
      onBackdropPress={onClose}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      backdropOpacity={0.7}
      style={styles.modal}
    >
      <View style={styles.modalContainer}>
        <LinearGradient
          colors={isDonor ? ['#667eea', '#764ba2'] : ['#f093fb', '#f5576c']}
          style={styles.header}
        >
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close-circle" size={32} color="white" />
          </TouchableOpacity>
          
          <View style={styles.avatarLarge}>
            <Ionicons 
              name={isDonor ? "gift" : "medical"} 
              size={60} 
              color="white" 
            />
          </View>
          
          <Text style={styles.profileName}>{profile.name}</Text>
          
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>
              {isDonor ? '🎁 Donor' : '🏥 Receiver'}
            </Text>
          </View>
        </LinearGradient>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Personal Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Personal Information</Text>
            
            <View style={styles.detailCard}>
              <View style={styles.detailRow}>
                <View style={styles.detailIconContainer}>
                  <Ionicons name="person" size={24} color="#667eea" />
                </View>
                <View style={styles.detailTextContainer}>
                  <Text style={styles.detailLabel}>Full Name</Text>
                  <Text style={styles.detailValue}>{profile.name}</Text>
                </View>
              </View>

              <View style={styles.separator} />

              <View style={styles.detailRow}>
                <View style={styles.detailIconContainer}>
                  <Ionicons name="calendar" size={24} color="#667eea" />
                </View>
                <View style={styles.detailTextContainer}>
                  <Text style={styles.detailLabel}>Age</Text>
                  <Text style={styles.detailValue}>{profile.age} years old</Text>
                </View>
              </View>

              <View style={styles.separator} />

              <View style={styles.detailRow}>
                <View style={styles.detailIconContainer}>
                  <Ionicons name="water" size={24} color="#667eea" />
                </View>
                <View style={styles.detailTextContainer}>
                  <Text style={styles.detailLabel}>Blood Group</Text>
                  <Text style={styles.detailValue}>{profile.bloodGroup}</Text>
                </View>
              </View>

              <View style={styles.separator} />

              <View style={styles.detailRow}>
                <View style={styles.detailIconContainer}>
                  <Ionicons name="location" size={24} color="#667eea" />
                </View>
                <View style={styles.detailTextContainer}>
                  <Text style={styles.detailLabel}>Location</Text>
                  <Text style={styles.detailValue}>{profile.location}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Medical Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Medical Information</Text>
            
            <View style={[styles.detailCard, styles.medicalCard]}>
              <View style={styles.medicalHeader}>
                <Ionicons name="medkit" size={28} color={isDonor ? "#667eea" : "#f093fb"} />
                <Text style={styles.medicalTitle}>
                  {isDonor ? 'Organ Available for Donation' : 'Organ Needed'}
                </Text>
              </View>
              <Text style={[styles.organValue, isDonor ? styles.donorOrgan : styles.receiverOrgan]}>
                {profile.organToDonate || profile.organNeeded}
              </Text>
            </View>
          </View>

          {/* Contact Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Contact Information</Text>
            
            <TouchableOpacity 
              style={styles.contactButton}
              onPress={handleCall}
              disabled={!profile.phone}
            >
              <View style={styles.contactButtonContent}>
                <Ionicons name="call" size={24} color="#fff" />
                <View style={styles.contactTextContainer}>
                  <Text style={styles.contactLabel}>Phone</Text>
                  <Text style={styles.contactValue}>{profile.phone || 'Not available'}</Text>
                </View>
              </View>
              {profile.phone && <Ionicons name="chevron-forward" size={24} color="#fff" />}
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.contactButton, styles.emailButton]}
              onPress={handleEmail}
              disabled={!profile.email}
            >
              <View style={styles.contactButtonContent}>
                <Ionicons name="mail" size={24} color="#fff" />
                <View style={styles.contactTextContainer}>
                  <Text style={styles.contactLabel}>Email</Text>
                  <Text style={styles.contactValue}>{profile.email || 'Not available'}</Text>
                </View>
              </View>
              {profile.email && <Ionicons name="chevron-forward" size={24} color="#fff" />}
            </TouchableOpacity>
          </View>

          {/* Additional Info */}
          <View style={styles.infoBox}>
            <Ionicons name="information-circle" size={24} color="#667eea" />
            <Text style={styles.infoText}>
              {isDonor 
                ? 'This person is willing to donate organs to save lives. Please contact them if you need assistance.'
                : 'This person is looking for an organ donor. Please reach out if you can help.'}
            </Text>
          </View>

          <View style={styles.bottomPadding} />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modal: {
    margin: 0,
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    height: '90%',
    overflow: 'hidden',
  },
  header: {
    paddingTop: 20,
    paddingBottom: 30,
    alignItems: 'center',
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: 15,
    right: 15,
    zIndex: 1,
  },
  avatarLarge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 15,
  },
  profileName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 10,
  },
  roleBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  roleBadgeText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  detailCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 15,
    padding: 15,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#e7eafd',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  detailTextContainer: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  separator: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 8,
  },
  medicalCard: {
    backgroundColor: '#f8f9fa',
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  medicalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  medicalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 10,
  },
  organValue: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    paddingVertical: 15,
    borderRadius: 10,
  },
  donorOrgan: {
    backgroundColor: '#e7eafd',
    color: '#667eea',
  },
  receiverOrgan: {
    backgroundColor: '#fdeaf3',
    color: '#f093fb',
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#667eea',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
  },
  emailButton: {
    backgroundColor: '#f093fb',
  },
  contactButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  contactTextContainer: {
    marginLeft: 15,
  },
  contactLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 2,
  },
  contactValue: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#e7eafd',
    padding: 15,
    borderRadius: 12,
    marginTop: 10,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#667eea',
    marginLeft: 10,
    lineHeight: 20,
  },
  bottomPadding: {
    height: 20,
  },
});
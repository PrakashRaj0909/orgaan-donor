import React from 'react';
import { View, FlatList, StyleSheet, Text } from 'react-native';
import { Card } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';

const mockReceivers = [
  { id: '1', name: 'John Doe', age: 35, bloodType: 'O+', organNeeded: 'Kidney' },
  { id: '2', name: 'Jane Smith', age: 42, bloodType: 'A-', organNeeded: 'Liver' },
  { id: '3', name: 'Alice Johnson', age: 28, bloodType: 'B+', organNeeded: 'Heart' },
];

export default function DonorDashboard({ params }) {  // Changed from { route } to { params }
  const donorDetails = params || {  // Access params directly
    name: 'Unknown Donor',
    age: '',
    bloodGroup: '',
    personalDetails: '',
    organToDonate: '',
    email: '',
  };
  const allProfiles = [
    {
      id: 'donor',
      name: donorDetails.name,
      age: donorDetails.age,
      bloodGroup: donorDetails.bloodGroup,
      personalDetails: donorDetails.personalDetails,
      organToDonate: donorDetails.organToDonate,
    },
    ...mockReceivers.map((receiver) => ({ ...receiver, id: `receiver-${receiver.id}` })),
  ];

  const renderProfile = ({ item }) => (
    <Card style={styles.card}>
      <Card.Content>
        <Text style={styles.profileName}>{item.name}</Text>
        <Text>Age: {item.age}</Text>
        <Text>Blood Type: {item.bloodGroup}</Text>
        {item.organNeeded && <Text>Organ Needed: {item.organNeeded}</Text>}
        {item.organToDonate && <Text>Organ to Donate: {item.organToDonate}</Text>}
        {item.personalDetails && <Text>Details: {item.personalDetails}</Text>}
      </Card.Content>
    </Card>
  );

  return (
    <LinearGradient colors={['#4c669f', '#3b5998', '#192f6a']} style={styles.container}>
      <FlatList
        data={allProfiles}
        renderItem={renderProfile}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  card: {
    marginBottom: 15,
    borderRadius: 10,
    elevation: 4,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  list: {
    paddingBottom: 20,
  },
});
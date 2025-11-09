import { Stack } from 'expo-router';
import { DataProvider } from '../contexts/DataContext';

export default function RootLayout() {
  return (
    <DataProvider>
      <Stack>
        <Stack.Screen name="index" options={{ title: 'Organ Donor App' }} />
        <Stack.Screen name="donor" options={{ title: 'Donor Dashboard' }} />
        <Stack.Screen name="receiver" options={{ title: 'Receiver Dashboard' }} />
      </Stack>
    </DataProvider>
  );
}
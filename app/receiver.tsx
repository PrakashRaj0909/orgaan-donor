import { useContext } from 'react';  // Fixed: Import from 'react', not 'expo-router'
import Dashboard from '../components/Dashboard';
import { DataContext } from '../contexts/DataContext';

export default function Receiver() {
  const { donors } = useContext(DataContext);
  return <Dashboard title="Donor Profiles" profiles={donors} />;
}
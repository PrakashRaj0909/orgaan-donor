import { useContext } from 'react';  // Fixed: Import from 'react'
import Dashboard from '../components/Dashboard';
import { DataContext } from '../contexts/DataContext';

export default function Donor() {
  const { receivers } = useContext(DataContext);
  return <Dashboard title="Receiver Profiles" profiles={receivers} />;
}
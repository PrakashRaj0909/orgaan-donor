import React from 'react';
import Dashboard from '../components/Dashboard';

const mockDonors = [
  { id: '1', name: 'Mike Brown', age: 30, bloodType: 'O+', organsAvailable: 'Kidney, Liver' },
  { id: '2', name: 'Sarah Lee', age: 38, bloodType: 'AB+', organsAvailable: 'Heart' },
  { id: '3', name: 'David Kim', age: 45, bloodType: 'A+', organsAvailable: 'Kidney' },
];

export default function ReceiverDashboard() {
  return (
    <Dashboard
      title="Donor Profiles"
      data={mockDonors}
      searchPlaceholder="Search by name or organs available..."
    />
  );
}
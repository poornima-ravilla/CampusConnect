export const mockEvents = [
  {
    id: 1,
    eventName: 'Tech Symposium 2025',
    type: 'auditorium',
    location: 'Main Auditorium',
    startDate: '2025-11-10',
    endDate: '2025-11-10',
    organizer: 'Computer Science Club',
    status: 'approved',
  },
  {
    id: 2,
    eventName: 'Annual Sports Day',
    type: 'vehicle',
    location: 'Bus - KA01AB1234',
    startDate: '2025-11-12',
    endDate: '2025-11-12',
    organizer: 'Sports Department',
    status: 'approved',
  },
  {
    id: 3,
    eventName: 'Cultural Festival',
    type: 'auditorium',
    location: 'Central Hall',
    startDate: '2025-11-15',
    endDate: '2025-11-17',
    organizer: 'Cultural Club',
    status: 'approved',
  },
];

export const mockBookings = [
  {
    id: 1,
    eventName: 'Workshop on AI',
    type: 'auditorium',
    startDate: '2025-11-20',
    endDate: '2025-11-20',
    status: 'pending',
    requestedBy: 'Dr. John Smith',
    role: 'staff',
  },
  {
    id: 2,
    eventName: 'Field Trip to Museum',
    type: 'vehicle',
    vehicleType: 'Bus',
    startDate: '2025-11-22',
    endDate: '2025-11-22',
    status: 'pending',
    requestedBy: 'Photography Club',
    role: 'club',
  },
];

export const vehicleTypes = ['Bus','Car'];

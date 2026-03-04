import { useState, useEffect } from 'react';
import { FaUserPlus, FaCalendarCheck, FaHistory, FaCheck, FaTimes, FaUser } from 'react-icons/fa';
import { adminAPI, bookingAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { mockBookings } from '../utils/mockData';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('registrations');
  const [registrations, setRegistrations] = useState([]);
  const [pendingBookings, setPendingBookings] = useState([]);
  const [approvedBookings, setApprovedBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailData, setDetailData] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [regResponse, pendingResponse, acceptedResponse] = await Promise.all([
        adminAPI.getPendingRegistrations(),
        adminAPI.getPendingBookings(),
        adminAPI.getAcceptedBookings(),
      ]);
      setRegistrations(regResponse.data);
      const pendingData = (pendingResponse.data || []).map((booking) => ({
        ...booking,
        source: 'REQUEST',
      }));
      const approvedData = (acceptedResponse.data || []).map((booking) => ({
        ...booking,
        source: 'ACCEPTED',
      }));
      setPendingBookings(pendingData);
      setApprovedBookings(approvedData);
    } catch (error) {
      console.error('Error fetching data:', error);
      // Fallback to mock data if API fails
      setRegistrations([
        { id: 1, name: 'Dr. John Smith', email: 'john@example.com', role: 'staff', department: 'Computer Science' },
        { id: 2, name: 'Photography Club', email: 'photo@example.com', role: 'club', clubName: 'Photography Club' },
      ]);
      setPendingBookings(mockBookings.map((booking) => ({ ...booking, source: 'REQUEST' })));
      setApprovedBookings([]);
    } finally {
      setLoading(false);
    }
  };

  // const handleApproveRegistration = async (id) => {
  //   try {
  //     await adminAPI.approveRegistration(id);
  //     setRegistrations(registrations.filter((r) => r.id !== id));
  //   } catch (error) {
  //     console.error('Error approving registration:', error);
  //   }
  // };

  // const handleRejectRegistration = async (id) => {
  //   try {
  //     await adminAPI.rejectRegistration(id);
  //     setRegistrations(registrations.filter((r) => r.id !== id));
  //   } catch (error) {
  //     console.error('Error rejecting registration:', error);
  //   }
  // };
//   const handleApproveRegistration = async (id, role) => {
//   try {
//     await adminAPI.approveRegistration(id, role);
//     setRegistrations(registrations.filter((r) => r.id !== id));
//   } catch (error) {
//     console.error('Error approving registration:', error);
//   }
// };

// const handleRejectRegistration = async (id, role) => {
//   try {
//     await adminAPI.rejectRegistration(id, role);
//     setRegistrations(registrations.filter((r) => r.id !== id));
//   } catch (error) {
//     console.error('Error rejecting registration:', error);
//   }
// };

const handleApproveRegistration = async (id, role) => {
  try {
    if (role === "staff") {
      await adminAPI.approveStaff(id);
    } else if (role === "club") {
      await adminAPI.approveClub(id);
    }

    // Remove approved registration from state
    setRegistrations(registrations.filter((r) => r.id !== id));
  } catch (error) {
    console.error(`Error approving ${role} registration:`, error);
  }
};

const handleRejectRegistration = async (id, role) => {
  try {
    if (role === "staff") {
      await adminAPI.rejectStaff(id);
    } else if (role === "club") {
      await adminAPI.rejectClub(id);
    }

    // Remove rejected registration from state
    setRegistrations(registrations.filter((r) => r.id !== id));
  } catch (error) {
    console.error(`Error rejecting ${role} registration:`, error);
  }
};


  const handleApproveBooking = async (id) => {
    try {
      await adminAPI.approveBooking(id);
      setPendingBookings(pendingBookings.filter((b) => b.id !== id));
      const acceptedResponse = await adminAPI.getAcceptedBookings();
      const approvedData = (acceptedResponse.data || []).map((booking) => ({
        ...booking,
        source: 'ACCEPTED',
      }));
      setApprovedBookings(approvedData);
    } catch (error) {
      console.error('Error approving booking:', error);
    }
  };

  const handleRejectBooking = async (id) => {
    try {
      await adminAPI.rejectBooking(id);
      setPendingBookings(pendingBookings.filter((b) => b.id !== id));
    } catch (error) {
      console.error('Error rejecting booking:', error);
    }
  };

  const openBookingDetails = async (bookingId, source = 'REQUEST') => {
    try {
      setDetailLoading(true);
      setDetailError('');
      setDetailModalOpen(true);
      const res = await bookingAPI.getBookingDetails(bookingId, source);
      setDetailData(res.data);
    } catch (error) {
      console.error('Error fetching booking details:', error);
      setDetailError('Failed to load booking details.');
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetailModal = () => {
    setDetailModalOpen(false);
    setDetailData(null);
    setDetailError('');
  };

  const handleCardKeyDown = (event, bookingId, source) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openBookingDetails(bookingId, source);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          {user && (user.name || user.email) && (
            <p className="text-gray-600 mt-2 flex items-center">
              <FaUser className="mr-2" />
              Welcome, {user.name || user.email}
            </p>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-lg mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex">
              <button
                onClick={() => setActiveTab('registrations')}
                className={`px-6 py-4 font-semibold flex items-center ${
                  activeTab === 'registrations'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <FaUserPlus className="mr-2" />
                Pending Registrations
              </button>
              <button
                onClick={() => setActiveTab('bookings')}
                className={`px-6 py-4 font-semibold flex items-center ${
                  activeTab === 'bookings'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <FaCalendarCheck className="mr-2" />
                Pending Bookings
              </button>
              <button
                onClick={() => setActiveTab('approved')}
                className={`px-6 py-4 font-semibold flex items-center ${
                  activeTab === 'approved'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <FaHistory className="mr-2" />
                Approved Bookings
              </button>
            </nav>
          </div>

          <div className="p-8">
            {activeTab === 'registrations' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Pending User Registrations
                </h2>
                {registrations.length > 0 ? (
                  <div className="space-y-4">
                    {registrations.map((registration) => (
                      <div
                        key={registration.id}
                        className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition duration-200"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                              {registration.name}
                            </h3>
                            <p className="text-gray-600 mb-1">
                              <strong>Email:</strong> {registration.email}
                            </p>
                            <p className="text-gray-600 mb-1">
                              <strong>Role:</strong> {registration.role.charAt(0).toUpperCase() + registration.role.slice(1)}
                            </p>
                            {registration.department && (
                              <p className="text-gray-600">
                                <strong>Department:</strong> {registration.department}
                              </p>
                            )}
                            {registration.clubName && (
                              <p className="text-gray-600">
                                <strong>Club Name:</strong> {registration.clubName}
                              </p>
                            )}
                          </div>
                          <div className="flex space-x-2">
                            <button
                              // onClick={() => handleApproveRegistration(registration.id)}
                              onClick={() => handleApproveRegistration(registration.id, registration.role)}
                              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition duration-200 flex items-center"
                            >
                              <FaCheck className="mr-2" />
                              Approve
                            </button>
                            <button
                              onClick={() => handleRejectRegistration(registration.id)}
                              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition duration-200 flex items-center"
                            >
                              <FaTimes className="mr-2" />
                              Reject
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-12">
                    No pending registrations
                  </p>
                )}
              </div>
            )}

            {activeTab === 'bookings' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Pending Booking Requests
                </h2>
                {pendingBookings.length > 0 ? (
                  <div className="space-y-4">
                    {pendingBookings.map((booking) => (
                      <div
                        key={booking.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => openBookingDetails(booking.id, booking.source || 'REQUEST')}
                        onKeyDown={(event) => handleCardKeyDown(event, booking.id, booking.source || 'REQUEST')}
                        className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 mb-3">
                              {booking.eventName}
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                              <p className="text-gray-600">
                                <strong>Requester Type:</strong> {booking.requesterType || 'N/A'}
                              </p>
                              <p className="text-gray-600">
                                <strong>Requester ID:</strong> {booking.requesterId || 'N/A'}
                              </p>
                              <p className="text-gray-600">
                                <strong>Booking Type:</strong> {booking.bookingType === 'AUDITORIUM' ? 'Auditorium' : booking.bookingType === 'VEHICLE' ? 'Vehicle' : booking.bookingType || 'N/A'}
                              </p>
                              {booking.auditorium && (
                                <p className="text-gray-600">
                                  <strong>Auditorium:</strong> {booking.auditorium}
                                </p>
                              )}
                              {booking.vehicleType && (
                                <p className="text-gray-600">
                                  <strong>Vehicle Type:</strong> {booking.vehicleType}
                                </p>
                              )}
                              <p className="text-gray-600">
                                <strong>Start Date:</strong> {booking.startDate || 'N/A'}
                              </p>
                              <p className="text-gray-600">
                                <strong>End Date:</strong> {booking.endDate || 'N/A'}
                              </p>
                              {booking.startTime && (
                                <p className="text-gray-600">
                                  <strong>Start Time:</strong> {booking.startTime}
                                </p>
                              )}
                              {booking.endTime && (
                                <p className="text-gray-600">
                                  <strong>End Time:</strong> {booking.endTime}
                                </p>
                              )}
                              <p className="text-gray-600">
                                <strong>Status:</strong> {booking.status || 'PENDING'}
                              </p>
                              {booking.createdAt && (
                                <p className="text-gray-600">
                                  <strong>Created At:</strong> {new Date(booking.createdAt).toLocaleString()}
                                </p>
                              )}
                            </div>
                            {booking.description && (
                              <div className="mt-3 pt-3 border-t border-gray-200">
                                <p className="text-gray-600">
                                  <strong>Description:</strong>
                                </p>
                                <p className="text-gray-700 mt-1">{booking.description}</p>
                              </div>
                            )}
                          </div>
                          <div className="flex space-x-2 ml-4">
                            <button
                              onClick={(event) => {
                                event.stopPropagation();
                                handleApproveBooking(booking.id);
                              }}
                              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition duration-200 flex items-center h-fit"
                            >
                              <FaCheck className="mr-2" />
                              Approve
                            </button>
                            <button
                              onClick={(event) => {
                                event.stopPropagation();
                                handleRejectBooking(booking.id);
                              }}
                              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition duration-200 flex items-center h-fit"
                            >
                              <FaTimes className="mr-2" />
                              Reject
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-12">
                    No pending booking requests
                  </p>
                )}
              </div>
            )}

            {activeTab === 'approved' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Approved Bookings
                </h2>
                {approvedBookings.length > 0 ? (
                  <div className="space-y-4">
                    {approvedBookings.map((booking) => (
                      <div
                        key={booking.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => openBookingDetails(booking.id, booking.source || 'ACCEPTED')}
                        onKeyDown={(event) => handleCardKeyDown(event, booking.id, booking.source || 'ACCEPTED')}
                        className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          {booking.eventName}
                        </h3>
                        <p className="text-gray-600 mb-1">
                          <strong>Requested by:</strong> {booking.requestedBy}
                        </p>
                        <p className="text-gray-600 mb-1">
                          <strong>Type:</strong> {booking.bookingType === 'AUDITORIUM' ? 'Auditorium' : 'Vehicle'}
                        </p>
                        <p className="text-gray-600">
                          <strong>Date:</strong> {booking.startDate} to {booking.endDate}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-12">
                    No approved bookings yet
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

    {detailModalOpen && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
        <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full p-6 relative">
          <button
            onClick={closeDetailModal}
            className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
            aria-label="Close details"
          >
            ✕
          </button>
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Booking Details</h3>
          {detailLoading ? (
            <p className="text-gray-500">Loading details...</p>
          ) : detailError ? (
            <p className="text-red-500">{detailError}</p>
          ) : detailData ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { label: 'Requester Name', value: detailData.requesterName },
                  { label: 'Requester Email', value: detailData.requesterEmail },
                  { label: 'Requester Type', value: detailData.requesterType },
                  { label: 'Department / Club', value: detailData.department || detailData.clubName },
                  { label: 'Booking Type', value: detailData.bookingType },
                  { label: 'Purpose', value: detailData.purpose },
                  { label: 'Start Date', value: detailData.startDate },
                  { label: 'End Date', value: detailData.endDate },
                  { label: 'Start Time', value: detailData.startTime },
                  { label: 'End Time', value: detailData.endTime },
                  { label: 'Auditorium', value: detailData.auditorium },
                  { label: 'Vehicle Type', value: detailData.vehicleType },
                  { label: 'Status', value: detailData.status },
                ].map((item) => (
                  <div key={item.label}>
                    <p className="text-sm font-semibold text-gray-500">{item.label}</p>
                    <p className="text-gray-900">{item.value || 'N/A'}</p>
                  </div>
                ))}
              </div>
              {detailData.description && (
                <div>
                  <p className="text-sm font-semibold text-gray-500">Description / Reason</p>
                  <p className="text-gray-900 mt-1">{detailData.description}</p>
                </div>
              )}
            </div>
          ) : (
            <p className="text-gray-500">No details available.</p>
          )}
        </div>
      </div>
    )}
    </div>
  );
};

export default AdminDashboard;

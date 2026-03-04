import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaPlus, FaClock, FaCheckCircle, FaTimesCircle, FaUser } from 'react-icons/fa';
import { bookingAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ClubDashboard = () => {
  const { user } = useAuth();
  const [bookingHistory, setBookingHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailData, setDetailData] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const user = JSON.parse(localStorage.getItem("user") || "{}");

      if (!user || !user.id) {
        setLoading(false);
        return;
      }

      // Fetch full booking history (pending + accepted + rejected)
      const res = await bookingAPI.getBookingHistory();
      setBookingHistory(res.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch bookings.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'APPROVED':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'REJECTED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toUpperCase()) {
      case 'APPROVED':
        return <FaCheckCircle className="text-green-500" />;
      case 'PENDING':
        return <FaClock className="text-yellow-500" />;
      case 'REJECTED':
        return <FaTimesCircle className="text-red-500" />;
      default:
        return null;
    }
  };

  const openBookingDetails = async (bookingId, source = 'REQUEST') => {
    try {
      setDetailLoading(true);
      setDetailError("");
      setDetailModalOpen(true);
      const res = await bookingAPI.getBookingDetails(bookingId, source);
      setDetailData(res.data);
    } catch (err) {
      console.error(err);
      setDetailError("Failed to load booking details.");
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCardKeyDown = (event, bookingId, source) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openBookingDetails(bookingId, source);
    }
  };

  const closeDetailModal = () => {
    setDetailModalOpen(false);
    setDetailData(null);
    setDetailError("");
  };

  // Filter bookings by status
  const pendingBookings = bookingHistory.filter(b => b.status === 'PENDING');
  const approvedBookings = bookingHistory.filter(b => b.status === 'APPROVED');
  const rejectedBookings = bookingHistory.filter(b => b.status === 'REJECTED');

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Club Dashboard</h1>
            {user && user.name && (
              <p className="text-gray-600 mt-2 flex items-center">
                <FaUser className="mr-2" />
                Welcome, {user.name}
              </p>
            )}
            {error && <p className="text-red-500 mt-2">{error}</p>}
          </div>
          <div className="flex space-x-4">
            <Link
              to="/book/auditorium"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition duration-200 flex items-center"
            >
              <FaPlus className="mr-2" />
              New Booking
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-gray-500 text-sm font-semibold mb-2">Pending</h3>
            <p className="text-3xl font-bold text-yellow-600">{pendingBookings.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-gray-500 text-sm font-semibold mb-2">Approved</h3>
            <p className="text-3xl font-bold text-green-600">{approvedBookings.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-gray-500 text-sm font-semibold mb-2">Rejected</h3>
            <p className="text-3xl font-bold text-red-600">{rejectedBookings.length}</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Our Booking History (Pending + Accepted + Rejected)</h2>

          {loading ? (
            <p className="text-gray-500 text-center py-8">Loading...</p>
          ) : bookingHistory.length > 0 ? (
            <div className="space-y-4">
              {bookingHistory.map((booking) => (
                <div
                  key={booking.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => openBookingDetails(booking.id, booking.source || (booking.status === 'APPROVED' ? 'ACCEPTED' : 'REQUEST'))}
                  onKeyDown={(event) => handleCardKeyDown(event, booking.id, booking.source || (booking.status === 'APPROVED' ? 'ACCEPTED' : 'REQUEST'))}
                  className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        {getStatusIcon(booking.status)}
                        <h3 className="text-lg font-semibold text-gray-900 ml-2">
                          {booking.eventName}
                        </h3>
                      </div>
                      <p className="text-gray-600 mb-1">
                        <strong>Type:</strong> {booking.bookingType === 'AUDITORIUM' ? 'Auditorium' : 'Vehicle'}
                        {booking.vehicleType && ` - ${booking.vehicleType}`}
                        {booking.auditorium && ` - ${booking.auditorium}`}
                      </p>
                      <p className="text-gray-600 mb-1">
                        <strong>Date:</strong> {booking.startDate} to {booking.endDate}
                        {booking.startTime && booking.endTime && ` (${booking.startTime} - ${booking.endTime})`}
                      </p>
                      {booking.description && (
                        <p className="text-gray-600 mb-1">
                          <strong>Description:</strong> {booking.description}
                        </p>
                      )}
                      {(booking.acceptedAt || booking.createdAt) && (
                        <p className="text-gray-500 text-sm mt-2">
                          {booking.status === 'APPROVED' && booking.acceptedAt
                            ? `Approved on: ${new Date(booking.acceptedAt).toLocaleString()}`
                            : booking.createdAt
                            ? `Created on: ${new Date(booking.createdAt).toLocaleString()}`
                            : ''}
                        </p>
                      )}
                    </div>
                    <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(booking.status)}`}>
                      {booking.status.charAt(0).toUpperCase() + booking.status.slice(1).toLowerCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">No booking history yet</p>
              <Link
                to="/book/auditorium"
                className="text-blue-600 hover:text-blue-700 font-semibold"
              >
                Create your first booking
              </Link>
            </div>
          )}
        </div>
      </div>

      {detailModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={closeDetailModal}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-2xl font-bold"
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
                    { label: 'Event Name / Purpose', value: detailData.eventName || detailData.purpose },
                    { label: 'Start Date', value: detailData.startDate },
                    { label: 'End Date', value: detailData.endDate },
                    { label: 'Start Time', value: detailData.startTime || 'N/A' },
                    { label: 'End Time', value: detailData.endTime || 'N/A' },
                    { label: 'Auditorium', value: detailData.auditorium || 'N/A' },
                    { label: 'Vehicle Type', value: detailData.vehicleType || 'N/A' },
                    { label: 'Status', value: detailData.status },
                    { label: 'Created At', value: detailData.createdAt ? new Date(detailData.createdAt).toLocaleString() : 'N/A' },
                    { label: 'Accepted At', value: detailData.acceptedAt ? new Date(detailData.acceptedAt).toLocaleString() : 'N/A' },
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
                    <p className="text-gray-900 mt-1 p-3 bg-gray-50 rounded-lg">{detailData.description}</p>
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

export default ClubDashboard;

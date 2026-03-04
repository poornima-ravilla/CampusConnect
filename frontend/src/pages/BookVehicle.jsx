import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCar, FaCheckCircle, FaCheck, FaTimes } from 'react-icons/fa';
import { bookingAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { vehicleTypes } from '../utils/mockData';

const BookVehicle = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    reason: '',
    vehicleType: 'Bus',
    startDate: '',
    endDate: '',
    startTime: '',
    endTime: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [availabilityStatus, setAvailabilityStatus] = useState(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);

  const checkAvailability = async () => {
    if (!formData.startDate || !formData.endDate || !formData.startTime || !formData.endTime) {
      return;
    }

    const startDateTime = new Date(formData.startDate + ' ' + formData.startTime);
  const endDateTime = new Date(formData.endDate + ' ' + formData.endTime);
  const now = new Date(); // ⬅ REQUIRED

  // 🔹 Prevent API calling if dates are invalid
  if (startDateTime < now || startDateTime >= endDateTime) {
    setAvailabilityStatus(null);
    return;
  }

    setCheckingAvailability(true);
    try {
      const response = await bookingAPI.checkAvailability({
        bookingType: 'VEHICLE',
        vehicleType: formData.vehicleType,
        startDate: formData.startDate,
        endDate: formData.endDate,
        startTime: formData.startTime,
        endTime: formData.endTime,
      });
      setAvailabilityStatus(response.data.available);
    } catch (err) {
      setAvailabilityStatus(false);
    } finally {
      setCheckingAvailability(false);
    }
  };

  useEffect(() => {
    if (formData.startDate && formData.endDate && formData.startTime && formData.endTime) {
      const timeoutId = setTimeout(() => {
        checkAvailability();
      }, 500);
      return () => clearTimeout(timeoutId);
    } else {
      setAvailabilityStatus(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.startDate, formData.endDate, formData.startTime, formData.endTime, formData.vehicleType]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      navigate('/login');
      return;
    }

    if (availabilityStatus === false) {
      setError('The selected vehicle is not available for the chosen dates and times. Please select different dates/times.');
      return;
    }

    const startDateTime = new Date(formData.startDate + ' ' + formData.startTime);
  const endDateTime = new Date(formData.endDate + ' ' + formData.endTime);
  const now = new Date();

  if (startDateTime < now) {
    setError("Start date and time cannot be in the past.");
    return;
  }

  if (startDateTime >= endDateTime) {
    setError("End date and time must be later than start date and time.");
    return;
  }

    setError('');
    setLoading(true);

    try {
      await bookingAPI.createBooking({
        requesterType: user.role.toUpperCase(),
        requesterId: user.id,
        bookingType: 'VEHICLE',
        eventName: formData.reason,
        vehicleType: formData.vehicleType,
        startDate: formData.startDate,
        endDate: formData.endDate,
        startTime: formData.startTime,
        endTime: formData.endTime,
        description: formData.reason,
      });
      setSuccess(true);
      setTimeout(() => navigate(`/dashboard/${user.role}`), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 pt-16 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-xl p-8 text-center max-w-md">
          <FaCheckCircle className="text-green-500 text-6xl mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Booking Submitted!
          </h2>
          <p className="text-gray-600">
            Your vehicle booking request has been submitted and is pending admin approval.
            📧 An email notification will be sent to you once the admin reviews your request.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <div className="flex items-center mb-8">
            <FaCar className="text-green-600 text-4xl mr-4" />
            <h1 className="text-3xl font-bold text-gray-900">
              Book Vehicle
            </h1>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label className="block text-gray-700 text-sm font-semibold mb-2">
                Reason for Booking
              </label>
              <input
                type="text"
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 text-sm font-semibold mb-2">
                Vehicle Type
              </label>
              <select
                name="vehicleType"
                value={formData.vehicleType}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              >
                {vehicleTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-2">
                  Start Date
                </label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-2">
                  End Date
                </label>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-2">
                  Start Time
                </label>
                <input
                  type="time"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-2">
                  End Time
                </label>
                <input
                  type="time"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
            </div>

            {availabilityStatus !== null && (
              <div className={`mb-6 p-4 rounded-lg flex items-center ${
                availabilityStatus ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
              }`}>
                {availabilityStatus ? (
                  <>
                    <FaCheck className="text-green-600 mr-2" />
                    <span className="text-green-800 font-semibold">
                      {formData.vehicleType} is available for the selected dates and times
                    </span>
                  </>
                ) : (
                  <>
                    <FaTimes className="text-red-600 mr-2" />
                    <span className="text-red-800 font-semibold">
                      {formData.vehicleType} is not available for the selected dates and times. Please choose different dates/times.
                    </span>
                  </>
                )}
              </div>
            )}

            {checkingAvailability && (
              <div className="mb-6 text-center text-gray-600">
                Checking availability...
              </div>
            )}

            <p className="text-sm text-gray-500 mb-4">
              📧 An email notification will be sent to the admin for approval. You will receive an email once your booking is approved or rejected.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition duration-200 font-semibold disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Booking Request'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BookVehicle;

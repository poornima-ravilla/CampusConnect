import { Link } from 'react-router-dom';
import { FaBuilding, FaCar, FaCalendarAlt } from 'react-icons/fa';
import { mockEvents } from '../utils/mockData';
import { bookingAPI } from '../services/api';
import Calendar from 'react-calendar';
import { useState, useEffect } from 'react';
import 'react-calendar/dist/Calendar.css';

const Home = () => {
  const [date, setDate] = useState(new Date());
  const [acceptedBookings, setAcceptedBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAcceptedBookings();
  }, []);

  const fetchAcceptedBookings = async () => {
    try {
      const response = await bookingAPI.getAcceptedBookings();
      setAcceptedBookings(response.data || []);
    } catch (error) {
      console.error('Error fetching accepted bookings:', error);
      // Fallback to empty array
      setAcceptedBookings([]);
    } finally {
      setLoading(false);
    }
  };

  // Convert accepted bookings to events format
  const allEvents = acceptedBookings.map((booking) => ({
    id: booking.id,
    eventName: booking.eventName,
    type: booking.bookingType?.toLowerCase() || 'auditorium',
    location: booking.bookingType === 'AUDITORIUM' 
      ? (booking.auditorium || 'Auditorium') 
      : (booking.vehicleType || 'Vehicle'),
    organizer: booking.requesterType === 'STAFF' 
      ? `Staff Member` 
      : booking.requesterType === 'CLUB' 
      ? `Club` 
      : 'Organizer',
    startDate: booking.startDate,
    endDate: booking.endDate,
  }));

  // Use only API data (upcoming events = approved bookings with future dates)
  const displayEvents = allEvents;

  const ongoingEvents = displayEvents.filter((event) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(event.startDate);
    const end = new Date(event.endDate);
    return start <= today && end >= today;
  });

  const upcomingEvents = displayEvents.filter((event) => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const start = new Date(event.startDate);
      start.setHours(0, 0, 0, 0);
      // Show events that start today or in the future
      return start >= today;
    } catch (error) {
      console.error('Error parsing date:', event.startDate, error);
      return false;
    }
  });

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to CampusConnect
          </h1>
          <p className="text-xl text-gray-600">
            Book auditoriums and vehicles for your campus events
          </p>
        </div>

        {ongoingEvents.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <FaCalendarAlt className="mr-3 text-blue-600" />
              Currently Ongoing Events
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ongoingEvents.map((event) => (
                <div
                  key={event.id}
                  className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition duration-200"
                >
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {event.eventName}
                    </h3>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        event.type === 'auditorium'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {event.type === 'auditorium' ? 'Auditorium' : 'Vehicle'}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-2">
                    <strong>Location:</strong> {event.location}
                  </p>
                  <p className="text-gray-600 mb-2">
                    <strong>Organizer:</strong> {event.organizer}
                  </p>
                  <p className="text-gray-600">
                    <strong>Dates:</strong> {event.startDate} to {event.endDate}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <Link
            to="/book/auditorium"
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg shadow-lg p-8 hover:shadow-xl transition duration-200 transform hover:scale-105"
          >
            <div className="flex items-center justify-center mb-4">
              <FaBuilding size={64} />
            </div>
            <h3 className="text-2xl font-bold text-center mb-2">
              Book Auditorium
            </h3>
            <p className="text-center text-blue-100">
              Reserve an auditorium for your event
            </p>
          </Link>

          <Link
            to="/book/vehicle"
            className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg shadow-lg p-8 hover:shadow-xl transition duration-200 transform hover:scale-105"
          >
            <div className="flex items-center justify-center mb-4">
              <FaCar size={64} />
            </div>
            <h3 className="text-2xl font-bold text-center mb-2">
              Book Vehicle
            </h3>
            <p className="text-center text-green-100">
              Book a vehicle for your transportation needs
            </p>
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Upcoming Events Calendar
          </h2>
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-1">
              <Calendar
                onChange={setDate}
                value={date}
                className="w-full rounded-lg border-none shadow-md"
              />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                Upcoming Events
              </h3>
              {upcomingEvents.length > 0 ? (
                <div className="space-y-4">
                  {upcomingEvents.map((event) => (
                    <div
                      key={event.id}
                      className="border-l-4 border-blue-500 pl-4 py-2"
                    >
                      <h4 className="font-semibold text-gray-900">
                        {event.eventName}
                      </h4>
                      <p className="text-sm text-gray-600">{event.location}</p>
                      <p className="text-sm text-gray-500">
                        {event.startDate} - {event.endDate}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No upcoming events scheduled</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;

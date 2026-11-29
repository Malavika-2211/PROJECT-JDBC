import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';

import Home from './pages/Home';
import SearchResults from './pages/SearchResults';
import SeatSelectionPage from './pages/SeatSelectionPage';
import BookingConfirmationPage from './pages/BookingConfirmationPage';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';

import * as api from './services/api';
import { INITIAL_TRIPS, INITIAL_USER_BOOKINGS } from './services/mockData';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '2.5rem', maxWidth: '540px', margin: '0 auto', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
            <h3 style={{ color: '#0f2b48', fontSize: '1.3rem', marginBottom: '0.75rem', fontWeight: 700 }}>
              Temporary View Render Issue
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: 1.6 }}>
              {this.state.error?.message || 'A minor layout error occurred.'} Click below to reload your view cleanly.
            </p>
            <button 
              className="btn btn-primary" 
              onClick={() => {
                this.setState({ hasError: false });
                window.location.reload();
              }}
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  // Navigation & View State
  const [currentView, setView] = useState('home'); // 'home' | 'search' | 'seats' | 'confirmation' | 'dashboard' | 'admin'

  // Application State
  const [trips, setTrips] = useState(INITIAL_TRIPS);
  const [userBookings, setUserBookings] = useState(INITIAL_USER_BOOKINGS);
  const [currentUser, setCurrentUser] = useState({
    user_id: 2,
    name: 'Malavika',
    email: 'malavika@example.com',
    role: 'USER'
  });

  // Active Journey & Selection States
  const [searchParams, setSearchParams] = useState({
    source: 'New York',
    destination: 'Boston',
    departureTime: 'ALL',
    transportType: 'ALL'
  });
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [tripSeats, setTripSeats] = useState([]);
  const [lastConfirmedBooking, setLastConfirmedBooking] = useState(null);
  const [isLiveBackend, setIsLiveBackend] = useState(false);
  const [loading, setLoading] = useState(false);

  // Auth Modal State
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState('login');

  // Initial Load & Probe Backend Connectivity
  useEffect(() => {
    async function initData() {
      try {
        const tripsRes = await api.searchTrips('New York', 'Boston', 'ALL', 'ALL');
        if (tripsRes.data && tripsRes.data.length > 0) {
          setTrips(tripsRes.data);
        }
        setIsLiveBackend(tripsRes.isLive);

        const bookingsRes = await api.getUserBookings(currentUser ? currentUser.user_id : 2);
        if (bookingsRes.data) {
          setUserBookings(bookingsRes.data);
        }
      } catch (err) {
        console.warn('Backend probe returned offline:', err);
      }
    }
    initData();
  }, []);

  // Re-fetch bookings automatically when navigating to the dashboard
  useEffect(() => {
    if (currentView === 'dashboard') {
      const uId = currentUser ? (currentUser.user_id || currentUser.userId || 2) : 2;
      api.getUserBookings(uId).then(res => {
        if (res && res.data) {
          setUserBookings(res.data);
        }
      }).catch(err => console.warn('Could not refresh bookings on dashboard open:', err));
    }
  }, [currentView, currentUser]);

  // 1. Search Action
  const handleSearch = async (params) => {
    setSearchParams(params);
    setLoading(true);
    try {
      const res = await api.searchTrips(params.source, params.destination, params.transportType, params.departureTime);
      setTrips(res.data);
      setIsLiveBackend(res.isLive);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
      setView('search');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // 2. Select Trip & Load Seats
  const handleSelectTrip = async (trip) => {
    setSelectedTrip(trip);
    setLoading(true);
    try {
      const res = await api.getSeatsForTrip(trip.trip_id || trip.tripId, trip);
      setTripSeats(res.data);
      setIsLiveBackend(res.isLive);
    } catch (err) {
      console.error('Error loading seats:', err);
    } finally {
      setLoading(false);
      setView('seats');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // 3. Confirm Reservation (Transactional)
  const handleConfirmBooking = async ({ trip, selectedSeats, passengers, contactInfo, totalAmount }) => {
    setLoading(true);
    try {
      const payload = {
        userId: currentUser ? currentUser.user_id : 2,
        tripId: trip.trip_id || trip.tripId,
        journeyDate: searchParams.date || new Date().toISOString().split('T')[0],
        seats: selectedSeats.map(s => s.seat_number || s.seatNumber),
        passengers: passengers,
        totalAmount: totalAmount
      };

      const res = await api.createBooking(payload);
      const newBooking = res.data;

      // Update bookings list
      setUserBookings(prev => [newBooking, ...prev]);

      // Deduct available seats locally
      setTrips(prev => prev.map(t => {
        const tId = t.trip_id || t.tripId;
        if (tId === (trip.trip_id || trip.tripId)) {
          return {
            ...t,
            available_seats: Math.max(0, (t.available_seats || t.availableSeats) - selectedSeats.length),
            availableSeats: Math.max(0, (t.availableSeats || t.available_seats) - selectedSeats.length)
          };
        }
        return t;
      }));

      setLastConfirmedBooking(newBooking);
      setView('confirmation');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      alert(`Booking failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 4. Cancel Booking (Releases Seats)
  const handleCancelBooking = async (bookingReference) => {
    setLoading(true);
    try {
      await api.cancelBooking(bookingReference);
      // Mark as CANCELLED in state
      setUserBookings(prev => prev.map(b => {
        const ref = b.booking_reference || b.bookingReference;
        if (ref === bookingReference) {
          return { ...b, status: 'CANCELLED' };
        }
        return b;
      }));
    } catch (err) {
      alert(`Cancellation failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 5. Admin: Add New Trip
  const handleAddTrip = async (newTripData) => {
    try {
      const res = await api.addTrip(newTripData);
      setTrips(prev => [res.data, ...prev]);
    } catch (err) {
      alert(`Failed to add trip: ${err.message}`);
    }
  };

  // 6. Admin: Toggle Trip Active/Inactive
  const handleToggleTripStatus = async (tripId) => {
    const trip = trips.find(t => (t.trip_id || t.tripId) === tripId);
    if (!trip) return;
    const currentStatus = trip.status;

    try {
      await api.toggleTripStatus(tripId, currentStatus);
      setTrips(prev => prev.map(t => {
        if ((t.trip_id || t.tripId) === tripId) {
          const nextStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
          return { ...t, status: nextStatus };
        }
        return t;
      }));
    } catch (err) {
      alert(`Failed to update status: ${err.message}`);
    }
  };

  // 7. Authentication
  const handleOpenAuth = (tab = 'login') => {
    setAuthModalTab(tab);
    setAuthModalOpen(true);
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    setAuthModalOpen(false);
  };

  const handleLogout = async () => {
    await api.logoutUser();
    setCurrentUser(null);
    if (currentView === 'dashboard' || currentView === 'admin') {
      setView('home');
    }
  };

  return (
    <div className="app-wrapper">
      {/* College Project & Live API Status Banner */}
      <div className="demo-banner">
        <span className="demo-banner-badge">COLLEGE PROJECT</span>
        <span>
          TravelEase Full-Stack System (React + Jakarta Servlets + JDBC + MySQL 8.0)
        </span>
        <span style={{ 
          marginLeft: 'auto', 
          display: 'inline-flex', 
          alignItems: 'center', 
          gap: '0.35rem',
          background: isLiveBackend ? '#10b981' : '#f59e0b',
          color: '#ffffff',
          padding: '0.1rem 0.5rem',
          borderRadius: '4px',
          fontSize: '0.7rem',
          fontWeight: 700
        }}>
          {isLiveBackend ? '● CONNECTED TO JAVA BACKEND' : '○ LOCAL PROTOTYPE MODE'}
        </span>
      </div>

      {/* Navigation Bar */}
      <Navbar 
        currentView={currentView}
        setView={setView}
        currentUser={currentUser}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
      />

      {/* Loading Overlay */}
      {loading && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          background: 'linear-gradient(90deg, #0d9488, #2dd4bf)',
          zIndex: 9999,
          animation: 'pulse 1s infinite'
        }} />
      )}

      {/* Page Routing */}
      <ErrorBoundary>
        <main className="main-content">
          {currentView === 'home' && (
            <Home onSearch={handleSearch} />
          )}

          {currentView === 'search' && (
            <SearchResults 
              searchParams={searchParams}
              trips={trips}
              onSelectTrip={handleSelectTrip}
              onBackToSearch={() => setView('home')}
            />
          )}

          {currentView === 'seats' && selectedTrip && (
            <SeatSelectionPage 
              trip={selectedTrip}
              seats={tripSeats}
              currentUser={currentUser}
              onBack={() => setView('search')}
              onConfirmBooking={handleConfirmBooking}
              onRequireAuth={() => handleOpenAuth('login')}
            />
          )}

          {currentView === 'confirmation' && lastConfirmedBooking && (
            <BookingConfirmationPage 
              booking={lastConfirmedBooking}
              onViewDashboard={() => setView('dashboard')}
              onBookAnother={() => setView('home')}
            />
          )}

          {currentView === 'dashboard' && (
            <UserDashboard 
              currentUser={currentUser}
              bookings={userBookings}
              onCancelBooking={handleCancelBooking}
              onNavigateSearch={() => setView('home')}
            />
          )}

          {currentView === 'admin' && (
            <AdminDashboard 
              trips={trips}
              bookings={userBookings}
              onAddTrip={handleAddTrip}
              onToggleTripStatus={handleToggleTripStatus}
            />
          )}
        </main>
      </ErrorBoundary>

      {/* Global Footer */}
      <Footer setView={setView} />

      {/* Login & Register Modal */}
      <AuthModal 
        isOpen={authModalOpen}
        initialTab={authModalTab}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}

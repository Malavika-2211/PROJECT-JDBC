/**
 * TravelEase API Service Client
 * ============================================================================
 * Communicates with Java Jakarta Servlets via HTTP/JSON REST endpoints.
 * Includes graceful fallback to mock data if the backend is offline.
 * ============================================================================
 */

import { 
  INITIAL_TRIPS, 
  INITIAL_USER_BOOKINGS, 
  generateSeatsForTrip 
} from './mockData';

const BASE_URL = '/api';

/**
 * Helper to execute fetch requests with error handling
 */
async function fetchJson(endpoint, options = {}) {
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      ...options
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Server responded with HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    // If backend is unreachable (e.g. Failed to fetch), rethrow with distinct flag
    error.isNetworkError = error.message.includes('Failed to fetch') || error.message.includes('NetworkError');
    throw error;
  }
}

// ----------------------------------------------------------------------------
// DATA NORMALIZERS (Ensures camelCase and snake_case dual compatibility)
// ----------------------------------------------------------------------------
export function normalizeTrip(t) {
  if (!t) return t;
  const tripId = t.trip_id || t.tripId;
  const transportType = (t.transport_type || t.transportType || 'BUS').toUpperCase();
  const serviceName = t.service_name || t.serviceName || '';
  const departureTime = t.departure_time || t.departureTime || '';
  const arrivalTime = t.arrival_time || t.arrivalTime || '';
  const duration = t.duration || '';
  const fare = Number(t.fare || 0);
  const totalSeats = Number(t.total_seats ?? t.totalSeats ?? 32);
  const availableSeats = Number(t.available_seats ?? t.availableSeats ?? totalSeats);
  const status = (t.status || 'ACTIVE').toUpperCase();

  return {
    ...t,
    trip_id: tripId,
    tripId: tripId,
    transport_type: transportType,
    transportType: transportType,
    service_name: serviceName,
    serviceName: serviceName,
    source: t.source || '',
    destination: t.destination || '',
    departure_time: departureTime,
    departureTime: departureTime,
    arrival_time: arrivalTime,
    arrivalTime: arrivalTime,
    duration: duration,
    fare: fare,
    total_seats: totalSeats,
    totalSeats: totalSeats,
    available_seats: availableSeats,
    availableSeats: availableSeats,
    status: status
  };
}

export function normalizeSeat(s) {
  if (!s) return s;
  const seatId = s.seat_id || s.seatId;
  const tripId = s.trip_id || s.tripId;
  const seatNumber = s.seat_number || s.seatNumber || '';
  const row = Number(s.row ?? s.rowNum ?? 1);
  const column = (s.column || s.colLetter || '').toUpperCase();
  const status = (s.status || 'AVAILABLE').toUpperCase();

  return {
    ...s,
    seat_id: seatId,
    seatId: seatId,
    trip_id: tripId,
    tripId: tripId,
    seat_number: seatNumber,
    seatNumber: seatNumber,
    row: row,
    rowNum: row,
    column: column,
    colLetter: column,
    status: status
  };
}

export function normalizeBooking(b) {
  if (!b) return b;
  const ref = b.booking_reference || b.bookingReference || '';
  const amt = Number(b.total_amount ?? b.totalAmount ?? 0);
  const rawSeats = b.seats;
  const seats = Array.isArray(rawSeats) ? rawSeats : (rawSeats ? [rawSeats] : []);
  const rawPassengers = b.passengers;
  const passengers = Array.isArray(rawPassengers) ? rawPassengers : [];
  const transportType = (b.transport_type || b.transportType || 'BUS').toUpperCase();
  const serviceName = b.service_name || b.serviceName || 'Travel Service';
  const departureTime = b.departure_time || b.departureTime || '';
  const arrivalTime = b.arrival_time || b.arrivalTime || '';
  const journeyDate = b.journey_date || b.journeyDate || '';
  const bookingDate = b.booking_date || b.bookingDate || '';
  const status = (b.status || 'CONFIRMED').toUpperCase();
  const userId = b.user_id || b.userId || 2;
  const tripId = b.trip_id || b.tripId || 1;

  return {
    ...b,
    booking_id: b.booking_id || b.bookingId,
    bookingId: b.bookingId || b.booking_id,
    booking_reference: ref,
    bookingReference: ref,
    user_id: userId,
    userId: userId,
    trip_id: tripId,
    tripId: tripId,
    journey_date: journeyDate,
    journeyDate: journeyDate,
    booking_date: bookingDate,
    bookingDate: bookingDate,
    total_amount: amt,
    totalAmount: amt,
    status: status,
    service_name: serviceName,
    serviceName: serviceName,
    transport_type: transportType,
    transportType: transportType,
    source: b.source || '',
    destination: b.destination || '',
    departure_time: departureTime,
    departureTime: departureTime,
    arrival_time: arrivalTime,
    arrivalTime: arrivalTime,
    seats: seats,
    passengers: passengers
  };
}

// ----------------------------------------------------------------------------
// 1. TRIP SEARCH & AVAILABILITY
// ----------------------------------------------------------------------------
export async function searchTrips(source, destination, type, departureTime) {
  try {
    const query = new URLSearchParams({
      source: source || '',
      destination: destination || '',
      type: type || 'ALL',
      departureTime: departureTime || 'ALL',
      timeDep: departureTime || 'ALL'
    }).toString();

    const result = await fetchJson(`/trips?${query}`);
    const rawData = result.data || result || [];
    const normalized = Array.isArray(rawData) ? rawData.map(normalizeTrip) : [];
    return { data: normalized, isLive: true };
  } catch (err) {
    console.warn('[API] Backend offline or error. Using local dataset:', err.message);
    // Filter local trips
    const filtered = INITIAL_TRIPS.filter(t => {
      const matchSrc = !source || t.source.toLowerCase().includes(source.toLowerCase());
      const matchDst = !destination || t.destination.toLowerCase().includes(destination.toLowerCase());
      const matchType = !type || type === 'ALL' || t.transport_type === type;
      return matchSrc && matchDst && matchType && t.status === 'ACTIVE';
    }).map(normalizeTrip);
    return { data: filtered, isLive: false };
  }
}

export async function getSeatsForTrip(tripId, fallbackTrip) {
  try {
    const query = new URLSearchParams({
      tripId: tripId.toString()
    }).toString();

    const result = await fetchJson(`/seats?${query}`);
    const rawData = result.data || result || [];
    const normalized = Array.isArray(rawData) ? rawData.map(normalizeSeat) : [];
    return { data: normalized, isLive: true };
  } catch (err) {
    console.warn('[API] Backend offline. Using generated local seat matrix:', err.message);
    const mockSeats = generateSeatsForTrip(fallbackTrip || { trip_id: tripId, transport_type: 'BUS' });
    return { data: mockSeats.map(normalizeSeat), isLive: false };
  }
}

// ----------------------------------------------------------------------------
// 2. TRANSACTIONAL BOOKING OPERATIONS
// ----------------------------------------------------------------------------
export async function createBooking(payload) {
  try {
    const result = await fetchJson('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    const b = result.data || result;
    return { data: normalizeBooking(b), isLive: true };
  } catch (err) {
    if (err.isNetworkError) {
      console.warn('[API] Backend offline. Simulating local booking creation.');
      const randomSuffix = Math.floor(10000 + Math.random() * 90000);
      const mockBooking = {
        booking_id: Date.now(),
        booking_reference: `TE-${new Date().getFullYear()}-${randomSuffix}`,
        trip_id: payload.tripId,
        journey_date: payload.journeyDate,
        seats: payload.seats,
        passengers: payload.passengers,
        total_amount: payload.totalAmount || (payload.seats.length * 35.00),
        booking_date: new Date().toISOString().split('T')[0],
        status: 'CONFIRMED'
      };
      return { data: normalizeBooking(mockBooking), isLive: false };
    }
    throw err;
  }
}

export async function cancelBooking(bookingReference) {
  try {
    const result = await fetchJson('/bookings/cancel', {
      method: 'POST',
      body: JSON.stringify({ bookingReference })
    });
    return { success: true, isLive: true };
  } catch (err) {
    if (err.isNetworkError) {
      console.warn('[API] Backend offline. Simulating local cancellation.');
      return { success: true, isLive: false };
    }
    throw err;
  }
}

export async function getUserBookings(userId = 1) {
  try {
    const result = await fetchJson(`/bookings?userId=${userId}`);
    const rawData = result.data || result || [];
    const normalized = Array.isArray(rawData) ? rawData.map(normalizeBooking) : [];
    return { data: normalized, isLive: true };
  } catch (err) {
    console.warn('[API] Backend offline. Returning local initial bookings.');
    const normalized = INITIAL_USER_BOOKINGS.map(normalizeBooking);
    return { data: normalized, isLive: false };
  }
}

// ----------------------------------------------------------------------------
// 3. AUTHENTICATION & SESSION
// ----------------------------------------------------------------------------
export async function loginUser(email, password) {
  try {
    const result = await fetchJson('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    return { data: result.data || result, isLive: true };
  } catch (err) {
    if (err.isNetworkError) {
      // Local fallback
      const isAdm = email.toLowerCase().includes('admin');
      return {
        data: {
          user_id: isAdm ? 1 : 2,
          name: isAdm ? 'System Administrator' : 'Malavika',
          email,
          role: isAdm ? 'ADMIN' : 'USER'
        },
        isLive: false
      };
    }
    throw err;
  }
}

export async function registerUser(name, email, password, role = 'USER') {
  try {
    const result = await fetchJson('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role })
    });
    return { data: result.data || result, isLive: true };
  } catch (err) {
    if (err.isNetworkError) {
      return {
        data: { user_id: 99, name, email, role },
        isLive: false
      };
    }
    throw err;
  }
}

export async function logoutUser() {
  try {
    await fetchJson('/auth/logout', { method: 'POST' });
  } catch (ignored) {}
}

export async function getCurrentUser() {
  try {
    const result = await fetchJson('/auth/me');
    return result.data || result;
  } catch (err) {
    return null;
  }
}

// ----------------------------------------------------------------------------
// 4. ADMIN DASHBOARD OPERATIONS
// ----------------------------------------------------------------------------
export async function getAdminStats() {
  try {
    const result = await fetchJson('/admin/stats');
    return { data: result.data || result, isLive: true };
  } catch (err) {
    return {
      data: {
        totalTrips: INITIAL_TRIPS.length,
        activeTrips: INITIAL_TRIPS.filter(t => t.status === 'ACTIVE').length,
        totalBookings: INITIAL_USER_BOOKINGS.length,
        confirmedBookings: INITIAL_USER_BOOKINGS.filter(b => b.status === 'CONFIRMED').length,
        grossRevenue: 228.00
      },
      isLive: false
    };
  }
}

export async function getAdminTrips() {
  try {
    const result = await fetchJson('/admin/trips');
    const rawData = result.data || result || [];
    const normalized = Array.isArray(rawData) ? rawData.map(normalizeTrip) : [];
    return { data: normalized, isLive: true };
  } catch (err) {
    return { data: INITIAL_TRIPS.map(normalizeTrip), isLive: false };
  }
}

export async function addTrip(tripData) {
  try {
    const result = await fetchJson('/admin/trips', {
      method: 'POST',
      body: JSON.stringify(tripData)
    });
    const t = result.data || result;
    return { data: normalizeTrip(t), isLive: true };
  } catch (err) {
    return { data: normalizeTrip({ ...tripData, trip_id: Date.now() }), isLive: false };
  }
}

export async function toggleTripStatus(tripId, currentStatus) {
  try {
    const result = await fetchJson('/admin/trips/toggle', {
      method: 'POST',
      body: JSON.stringify({ tripId, status: currentStatus })
    });
    return { success: true, isLive: true };
  } catch (err) {
    return { success: true, isLive: false };
  }
}

export async function getAdminBookings() {
  try {
    const result = await fetchJson('/admin/bookings');
    const rawData = result.data || result || [];
    const normalized = Array.isArray(rawData) ? rawData.map(normalizeBooking) : [];
    return { data: normalized, isLive: true };
  } catch (err) {
    return { data: INITIAL_USER_BOOKINGS.map(normalizeBooking), isLive: false };
  }
}

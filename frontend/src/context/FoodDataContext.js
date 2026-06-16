import React, { createContext, useContext, useReducer, useCallback } from 'react';

// ─── Initial seed data (in-memory only, resets on refresh) ──────────────────

const SEED_DONATIONS = [
  {
    id: 'don-001',
    name: 'Hotel Grand Palace',
    address: 'Connaught Place, New Delhi',
    phone: '+91 98765 43210',
    foodType: 'Cooked Meals',
    foodDescription: 'Vegetable Biryani',
    quantity: 50,
    prepTime: '10:00',
    expiryHours: 5,
    donorCategory: 'commercial',
    status: 'Available',
    time: '10 min ago',
    // Mock lat/lng for map pins
    lat: 28.628,
    lng: 77.219,
  },
  {
    id: 'don-002',
    name: 'Spice Garden',
    address: 'Karol Bagh, New Delhi',
    phone: '+91 91234 56789',
    foodType: 'Cooked Meals',
    foodDescription: 'Dal + Rice',
    quantity: 30,
    prepTime: '09:30',
    expiryHours: 3,
    donorCategory: 'commercial',
    status: 'Picked Up',
    time: '25 min ago',
    lat: 28.605,
    lng: 77.225,
  },
  {
    id: 'don-003',
    name: 'Café Delight',
    address: 'Hauz Khas, New Delhi',
    phone: '+91 99887 76655',
    foodType: 'Baked Goods',
    foodDescription: 'Pastries & Cakes',
    quantity: 20,
    prepTime: '08:00',
    expiryHours: 2,
    donorCategory: 'commercial',
    status: 'Available',
    time: '45 min ago',
    lat: 28.635,
    lng: 77.198,
  },
];

const SEED_ORDERS = [
  {
    id: 'ord-001',
    sourceId: 'don-001',
    donorName: 'Hotel Grand Palace',
    foodDescription: 'Vegetable Biryani',
    quantity: 50,
    pickupAddress: 'Connaught Place, New Delhi',
    dropAddress: 'Green Earth NGO, Lajpat Nagar, New Delhi',
    pickupLat: 28.628,
    pickupLng: 77.219,
    dropLat: 28.569,
    dropLng: 77.244,
    requestedBy: 'customer@demo.com',
    status: 'pending',
    createdAt: Date.now() - 1000 * 60 * 10, // 10 min ago
  },
  {
    id: 'ord-002',
    sourceId: 'don-003',
    donorName: 'Café Delight',
    foodDescription: 'Pastries & Cakes',
    quantity: 20,
    pickupAddress: 'Hauz Khas, New Delhi',
    dropAddress: 'Helping Hands NGO, Dwarka, New Delhi',
    pickupLat: 28.635,
    pickupLng: 77.198,
    dropLat: 28.595,
    dropLng: 77.21,
    requestedBy: 'ngo@demo.com',
    status: 'claimed',
    volunteerId: 'VOL-DEMO01',
    volunteerName: 'Ravi Kumar',
    createdAt: Date.now() - 1000 * 60 * 30, // 30 min ago
  },
  {
    id: 'ord-003',
    sourceId: 'don-002',
    donorName: 'Spice Garden',
    foodDescription: 'Dal + Rice',
    quantity: 30,
    pickupAddress: 'Karol Bagh, New Delhi',
    dropAddress: 'Community Center, Rohini, New Delhi',
    pickupLat: 28.605,
    pickupLng: 77.225,
    dropLat: 28.731,
    dropLng: 77.109,
    requestedBy: 'ngo2@demo.com',
    status: 'completed',
    volunteerId: 'VOL-DEMO01',
    volunteerName: 'Ravi Kumar',
    createdAt: Date.now() - 1000 * 60 * 90, // 90 min ago
    completedAt: Date.now() - 1000 * 60 * 60,
    rating: 5,
    feedback: 'Delivery was prompt and professional!',
  },
];

const SEED_NOTIFICATIONS = [
  { id: 'n-1', message: '🍕 New food available — 50 servings of Biryani from Hotel Grand Palace', time: '2 min ago', read: false },
  { id: 'n-2', message: '✅ Your donation of Pastries & Cakes was picked up', time: '15 min ago', read: false },
  { id: 'n-3', message: '🏢 Order confirmed by Green Earth NGO', time: '1 hr ago', read: true },
  { id: 'n-4', message: '🚴 Volunteer Ravi Kumar assigned for delivery #ord-001', time: '2 hrs ago', read: true },
];

// ─── Reducer ─────────────────────────────────────────────────────────────────

function foodDataReducer(state, action) {
  switch (action.type) {
    case 'ADD_DONATION': {
      const notification = {
        id: `n-${Date.now()}`,
        message: `🤲 New donation listed: ${action.payload.foodDescription} — ${action.payload.quantity} servings from ${action.payload.name}`,
        time: 'Just now',
        read: false,
      };
      return {
        ...state,
        donations: [action.payload, ...state.donations],
        notifications: [notification, ...state.notifications],
      };
    }

    case 'PLACE_ORDER': {
      const notification = {
        id: `n-${Date.now()}`,
        message: `📦 New order placed for "${action.payload.foodDescription}" by ${action.payload.requestedBy}`,
        time: 'Just now',
        read: false,
      };
      return {
        ...state,
        orders: [action.payload, ...state.orders],
        notifications: [notification, ...state.notifications],
      };
    }

    case 'CLAIM_ORDER': {
      const { orderId, volunteerId, volunteerName } = action.payload;
      const notification = {
        id: `n-${Date.now()}`,
        message: `🚴 Order #${orderId} claimed by volunteer ${volunteerName}`,
        time: 'Just now',
        read: false,
      };
      return {
        ...state,
        orders: state.orders.map((o) =>
          o.id === orderId
            ? { ...o, status: 'claimed', volunteerId, volunteerName }
            : o
        ),
        notifications: [notification, ...state.notifications],
      };
    }

    case 'COMPLETE_ORDER': {
      const { orderId } = action.payload;
      const notification = {
        id: `n-${Date.now()}`,
        message: `✅ Order #${orderId} marked as delivered!`,
        time: 'Just now',
        read: false,
      };
      return {
        ...state,
        orders: state.orders.map((o) =>
          o.id === orderId
            ? { ...o, status: 'completed', completedAt: Date.now() }
            : o
        ),
        notifications: [notification, ...state.notifications],
      };
    }

    case 'ADD_NOTIFICATION': {
      return {
        ...state,
        notifications: [action.payload, ...state.notifications],
      };
    }

    case 'MARK_NOTIFICATION_READ': {
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.payload ? { ...n, read: true } : n
        ),
      };
    }

    case 'MARK_ALL_NOTIFICATIONS_READ': {
      return {
        ...state,
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
      };
    }

    // Volunteer profile stored in Context (session only)
    case 'REGISTER_VOLUNTEER': {
      const notification = {
        id: `n-${Date.now()}`,
        message: `🚴 Volunteer ${action.payload.fullName} registered with ID ${action.payload.volunteerId}`,
        time: 'Just now',
        read: false,
      };
      return {
        ...state,
        volunteerProfile: action.payload,
        notifications: [notification, ...state.notifications],
      };
    }

    // Commercial donor contract (platform pays donor — mocked)
    case 'ACCEPT_CONTRACT': {
      const notification = {
        id: `n-${Date.now()}`,
        message: `📝 Contract accepted: ${action.payload.term} payout of ${action.payload.payout} (simulated)`,
        time: 'Just now',
        read: false,
      };
      return {
        ...state,
        activeContract: { ...action.payload, status: 'active', acceptedAt: Date.now() },
        notifications: [notification, ...state.notifications],
      };
    }

    // NGO membership tier (NGO pays platform — mocked)
    case 'ACTIVATE_NGO_MEMBERSHIP': {
      const notification = {
        id: `n-${Date.now()}`,
        message: `💎 NGO Membership activated: ${action.payload.tier} plan`,
        time: 'Just now',
        read: false,
      };
      return {
        ...state,
        ngoMembership: { ...action.payload, activatedAt: Date.now() },
        notifications: [notification, ...state.notifications],
      };
    }

    default:
      return state;
  }
}

// ─── Context + Provider ───────────────────────────────────────────────────────

const FoodDataContext = createContext(null);

export function FoodDataProvider({ children }) {
  const [state, dispatch] = useReducer(foodDataReducer, {
    donations: SEED_DONATIONS,
    orders: SEED_ORDERS,
    notifications: SEED_NOTIFICATIONS,
    volunteerProfile: null,     // Set after volunteer registers
    activeContract: null,       // Commercial donor contract (mocked payout)
    ngoMembership: null,        // NGO active plan (mocked payment)
  });

  // ── Mutator helpers (stable references via useCallback) ──────────────────

  const addDonation = useCallback((donationData) => {
    const donation = {
      id: `don-${Date.now()}`,
      status: 'Available',
      time: 'Just now',
      lat: 28.61 + (Math.random() - 0.5) * 0.1,
      lng: 77.21 + (Math.random() - 0.5) * 0.1,
      ...donationData,
    };
    dispatch({ type: 'ADD_DONATION', payload: donation });
    return donation;
  }, []);

  const placeOrder = useCallback((orderData) => {
    // Find the matching donation for pickup coords
    const donation = state.donations.find((d) => d.id === orderData.sourceId);
    const order = {
      id: `ord-${Date.now()}`,
      status: 'pending',
      createdAt: Date.now(),
      pickupLat: donation?.lat ?? 28.62,
      pickupLng: donation?.lng ?? 77.22,
      dropLat: 28.595 + (Math.random() - 0.5) * 0.05,
      dropLng: 77.21 + (Math.random() - 0.5) * 0.05,
      donorName: donation?.name ?? 'Unknown Donor',
      foodDescription: donation?.foodDescription ?? '',
      quantity: donation?.quantity ?? 0,
      pickupAddress: donation?.address ?? '',
      dropAddress: orderData.dropAddress ?? 'NGO / Customer address',
      ...orderData,
    };
    dispatch({ type: 'PLACE_ORDER', payload: order });
    return order;
  }, [state.donations]);

  const claimOrder = useCallback((orderId, volunteerId, volunteerName) => {
    dispatch({ type: 'CLAIM_ORDER', payload: { orderId, volunteerId, volunteerName } });
  }, []);

  const completeOrder = useCallback((orderId) => {
    dispatch({ type: 'COMPLETE_ORDER', payload: { orderId } });
  }, []);

  const addNotification = useCallback((message) => {
    dispatch({
      type: 'ADD_NOTIFICATION',
      payload: { id: `n-${Date.now()}`, message, time: 'Just now', read: false },
    });
  }, []);

  const markNotificationRead = useCallback((id) => {
    dispatch({ type: 'MARK_NOTIFICATION_READ', payload: id });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    dispatch({ type: 'MARK_ALL_NOTIFICATIONS_READ' });
  }, []);

  const registerVolunteer = useCallback((profile) => {
    dispatch({ type: 'REGISTER_VOLUNTEER', payload: profile });
  }, []);

  const acceptContract = useCallback((contractData) => {
    // MOCKED: In production this would trigger a real payout agreement.
    dispatch({ type: 'ACCEPT_CONTRACT', payload: contractData });
  }, []);

  const activateNgoMembership = useCallback((planData) => {
    // MOCKED: In production this would trigger a real payment.
    dispatch({ type: 'ACTIVATE_NGO_MEMBERSHIP', payload: planData });
  }, []);

  const value = {
    // State
    donations: state.donations,
    orders: state.orders,
    notifications: state.notifications,
    volunteerProfile: state.volunteerProfile,
    activeContract: state.activeContract,
    ngoMembership: state.ngoMembership,
    // Mutators
    addDonation,
    placeOrder,
    claimOrder,
    completeOrder,
    addNotification,
    markNotificationRead,
    markAllNotificationsRead,
    registerVolunteer,
    acceptContract,
    activateNgoMembership,
  };

  return (
    <FoodDataContext.Provider value={value}>
      {children}
    </FoodDataContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useFoodData() {
  const ctx = useContext(FoodDataContext);
  if (!ctx) throw new Error('useFoodData must be used inside <FoodDataProvider>');
  return ctx;
}

export default FoodDataContext;

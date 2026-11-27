import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';

// Reducers
import authReducer from './auth/authSlice';
import userReducer from './user/userSlice';
import carListReducer from './cars/carListSlice';
import carReducer from './cars/carsSlice';
import carListByUserReducer from './cars/carListByUser';
import deliveryAgentReducer from './deliveryAgent/deliveryAgentSlice';
import deliverySendersReducer from './deliverySenders/deliverySendersSlice';
import deliveryAgentByAirReducer from './deliveryAgentByAir/deliveryAgentByAirSlice';
import allBookingsSliceReducer from './allBookings/allBookingsSlice';
import deliverySendersByAirSliceReducer from './deliverySenderByAir/deliverySendersByAirSlice';
import helpAndSupportReducer from './helpAndSupport/helpAndSupportSlice';
import deletedAccountsSlice from './deletedAccounts/deletedAccountsSlice';
import deleteReasonsSlice from './deleteAccountReasons/deleteAccountReasonsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    users: userReducer,
    cars: carReducer,
    carList: carListReducer,
    carListByUser: carListByUserReducer,
    deliveryAgents: deliveryAgentReducer,
    deliverySenders: deliverySendersReducer,
    deliveryAgentByAir: deliveryAgentByAirReducer,
    allBookings: allBookingsSliceReducer,
    deliverySendersByAir: deliverySendersByAirSliceReducer,
    helpAndSupport: helpAndSupportReducer,
    deletedAccounts: deletedAccountsSlice,
    deleteReasons: deleteReasonsSlice,
    

      
    // Add other slices here as needed
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // disable check for non-serializable data in actions/state
    }),
  devTools: process.env.NODE_ENV !== 'production', // enable Redux DevTools in dev mode
});

// Types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Typed hooks
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

import { createSlice } from '@reduxjs/toolkit';

import { clearSession, getStoredUser, storeSession } from '../../services/authStorage';

const initialState = {
  user: getStoredUser(),
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action) {
      state.user = action.payload.user;
      storeSession(action.payload);
    },
    logout(state) {
      state.user = null;
      clearSession();
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;

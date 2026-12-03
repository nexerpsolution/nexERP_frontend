import { configureStore, createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type ReportPeriod = "Daily" | "Weekly" | "Monthly" | "Yearly";

interface UiState {
  sidebarOpen: boolean;
  mobileMenuOpen: boolean;
  reportPeriod: ReportPeriod;
}

const initialState: UiState = {
  sidebarOpen: true,
  mobileMenuOpen: false,
  reportPeriod: "Daily",
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setMobileMenuOpen(state, action: PayloadAction<boolean>) {
      state.mobileMenuOpen = action.payload;
    },
    setReportPeriod(state, action: PayloadAction<ReportPeriod>) {
      state.reportPeriod = action.payload;
    },
  },
});

export const { toggleSidebar, setMobileMenuOpen, setReportPeriod } = uiSlice.actions;

export const store = configureStore({
  reducer: { ui: uiSlice.reducer },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

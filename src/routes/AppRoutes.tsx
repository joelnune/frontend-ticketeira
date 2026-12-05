// routes/AppRoutes.tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Register from "../pages/auth/Register";
import ConfirmEmail from "../pages/auth/ConfirmEmail";
import ActivateAccount from "../pages/auth/ActivateAccount";
import Login from "../pages/auth/Login";
import { AuthProvider } from "../context/AuthContext";
import Home from "../pages/home/Home";
import ManageEvents from "../pages/events/ManageEvents";
import Layout from "../components/Layout";
import CreateEvent from "../pages/events/CreateEvent";
import NavigationSetup from "../providers/NavigationSetup";
import EventManagement from "../pages/events/EventManagement";
import { EventPage } from "../pages/EventPage";
import SearchResultsPage from "../pages/SearchResultsPage";
import CheckoutPage from "../pages/CheckoutPage";
import TicketsPage from "../pages/TicketsPage";

export function AppRoutes() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NavigationSetup />
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/confirm-email" element={<ConfirmEmail />} />
          <Route path="/activate" element={<ActivateAccount />} />
          <Route path="/login" element={<Login />} />
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/events/manage" element={<ManageEvents />} />
            <Route path="/events/create" element={<CreateEvent />} />
            <Route path="/events/manage/:eventId" element={<EventManagement />} />~
            <Route path="/events/:eventId" element={<EventPage />} />
            <Route path="/search" element={<SearchResultsPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/tickets" element={<TicketsPage />} />
            <Route path="*" element={<p>Page not found</p>} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
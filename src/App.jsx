import { useEffect } from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import Layout from "./layouts/Layout"
import Home from "./pages/properties/Home"
import Login from "./pages/properties/Login"
import About from "./pages/public/About";
import Contact from "./pages/public/Contact";
import Privacy from "./pages/public/Privacy";
import Terms from "./pages/public/Terms";
import PropertiesDetails from "./pages/properties/PropertiesDetails"
import Dashboard from "./pages/dashboard/Dashboard"
import Favorites from "./pages/dashboard/Favorites";
import MyTrips from "./pages/dashboard/MyTrip";
import MyBookings from "./pages/dashboard/MyBookings";
import HostDashboard from "./pages/host/HostDashboard"
import HostProperties from "./pages/host/HostProperties"
import HostBooking from './pages/host/HostBooking';
import HostEarnings from "./pages/host/HostEarnings"  
import HostInbox from "./pages/host/HostInbox"
import HostReviews from "./pages/host/HostReviews"
import HostProfile from "./pages/host/HostProfile";
import OperationsManager from "./pages/host/OperationsManager"
import HostDashboardOverview from "./pages/host/HostDashboardOverview"
import AuthRequired from "./components/AuthRequired"
function App() {
  return(

<BrowserRouter>
  <Routes>
    <Route path="/" element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="about" element={<About />} />
      <Route path="login" element={<Login />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      {/* Property details */}
      <Route path="properties/:id" element={<PropertiesDetails />} />
      <Route path="property/:id" element={<PropertiesDetails />} />

      {/* User pages */}
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="favorites" element={<Favorites />} />
      <Route path="trips" element={<MyTrips />} />
      <Route path="my-bookings" element={<MyBookings />} />

      {/* Legacy host dashboard URL */}
      <Route
        path="hostdashboard"
        element={<Navigate to="/host" replace />}
      />

      {/* Protected host routes */}
      <Route element={<AuthRequired />}>
        <Route path="host" element={<HostDashboard />}>
          <Route index element={<HostDashboardOverview />} />
          <Route path="properties" element={<HostProperties />} />
          <Route path="reservations" element={<HostBooking />} />
          <Route path="earnings" element={<HostEarnings />} />
          <Route path="messages" element={<HostInbox />} />
          <Route path="reviews" element={<HostReviews />} />
          <Route path="profile" element={<HostProfile />} />
          <Route path="operations" element={<OperationsManager />} />
        </Route>
      </Route>
    </Route>
  </Routes>
</BrowserRouter>

  )
}


export default App
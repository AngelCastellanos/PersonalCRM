import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { ContactsLayout } from './components/contacts/ContactsLayout';
import { ContactsWelcome } from './components/contacts/ContactsWelcome';
import { ContactProfile } from './pages/ContactProfile';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />

          <Route path="contacts" element={<ContactsLayout />}>
            <Route index element={<ContactsWelcome />} />
            <Route path=":contactId" element={<ContactProfile />} />
          </Route>

          <Route path="profile" element={<div className="p-4">Profile (Coming Soon)</div>} />
          <Route path="settings" element={<div className="p-4">Settings (Coming Soon)</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

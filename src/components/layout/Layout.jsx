import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { GlobalModals } from './GlobalModals';

export function Layout() {
    const [activeModal, setActiveModal] = useState(null);

    // Helper to open modal with optional data
    const handleOpenModal = (type, data = {}) => {
        setActiveModal({ type, data });
    };

    return (
        <div className="flex min-h-screen bg-background font-sans text-foreground">
            <Sidebar onAction={handleOpenModal} />
            <main className="flex-1 overflow-auto">
                <div className="container mx-auto p-4 md:p-8 max-w-5xl">
                    {/* Pass modal opener to pages */}
                    <Outlet context={{ openModal: handleOpenModal }} />
                </div>
            </main>
            <GlobalModals
                activeModal={activeModal}
                onClose={() => setActiveModal(null)}
            />
        </div>
    );
}

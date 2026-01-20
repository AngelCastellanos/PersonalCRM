import React from 'react';
import { AddContactModal } from '../contacts/AddContactModal';
import { LogInteractionModal } from '../interactions/LogInteractionModal';

export function GlobalModals({ activeModal, onClose }) {
    // activeModal can be a string 'type' or object { type: '...', data: ... }
    const type = typeof activeModal === 'string' ? activeModal : activeModal?.type;
    const data = typeof activeModal === 'object' ? activeModal?.data : {};

    return (
        <>
            <AddContactModal
                isOpen={type === 'add-contact'}
                onClose={onClose}
            />
            <LogInteractionModal
                isOpen={type === 'log-interaction'}
                onClose={onClose}
                initialData={data}
            />
        </>
    );
}

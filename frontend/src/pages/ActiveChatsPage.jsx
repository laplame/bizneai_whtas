import React from 'react';
import ActiveChats from '../components/ActiveChats';

const ActiveChatsPage = () => {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Chats Activos</h1>
        <p className="text-gray-600 mt-2">
          Visualiza y gestiona todos los chats activos del bot de WhatsApp
        </p>
      </div>
      
      <ActiveChats />
    </div>
  );
};

export default ActiveChatsPage;

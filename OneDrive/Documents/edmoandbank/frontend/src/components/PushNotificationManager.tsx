import React, { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import api from '../utils/api';

const urlBase64ToUint8Array = (base64String: string) => {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
};

const PushNotificationManager: React.FC = () => {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated && 'serviceWorker' in navigator && 'PushManager' in window) {
      registerServiceWorkerAndSubscribe();
    }
  }, [isAuthenticated]);

  const registerServiceWorkerAndSubscribe = async () => {
    try {
      const registration = await navigator.serviceWorker.register('/service-worker.js');
      
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        console.log('Push notification permission denied');
        return;
      }

      const existingSubscription = await registration.pushManager.getSubscription();
      if (existingSubscription) {
        return; // Already subscribed
      }

      // Fetch public key
      const response = await api.get('/notifications/vapidPublicKey');
      const { publicKey } = response.data;

      const convertedVapidKey = urlBase64ToUint8Array(publicKey);

      const newSubscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: convertedVapidKey
      });

      await api.post('/notifications/subscribe', { subscription: newSubscription });
      console.log('Push notification subscribed successfully');

    } catch (error) {
      console.error('Failed to subscribe to push notifications:', error);
    }
  };

  return null;
};

export default PushNotificationManager;

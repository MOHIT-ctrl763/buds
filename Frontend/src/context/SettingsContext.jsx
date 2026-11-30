import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../lib/api';

const DEFAULT_SETTINGS = {
  brandName: 'Aud',
  announcementText: 'Complimentary White-Glove Delivery & Free Bespoke Laser Engraving on All Orders',
  supportPhone: '1800-267-6621',
  supportEmail: 'support@aud-audio.com',
  deliveryPromise: 'Complimentary 48H White-Glove Delivery',
  maintenanceMode: false,
  storyCategories: [],
};

const SettingsContext = createContext(DEFAULT_SETTINGS);

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    api
      .getSettings()
      .then((res) => {
        if (res.data) {
          setSettings((prev) => ({ ...prev, ...res.data }));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <SettingsContext.Provider value={settings}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface FuelLog {
  id: string;
  liters: number;
  price: number;
  date: string; // ISO string
}

export interface UserSettings {
  lastOilChangeDate: string; // ISO string
  maintenanceIntervalDays: number;
  currency: string;
  language: string;
}

export type AppTab = 'home' | 'history' | 'settings';

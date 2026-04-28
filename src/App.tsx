/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Home, History, Settings, Plus, Trash2, PenTool } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { FuelLog, UserSettings, AppTab } from './types';

// Simple utility for formatting currency
const formatVND = (amount: number) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
};

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [logs, setLogs] = useState<FuelLog[]>(() => {
    const saved = localStorage.getItem('fuel_logs');
    return saved ? JSON.parse(saved) : [];
  });

  const [settings, setSettings] = useState<UserSettings>(() => {
    const saved = localStorage.getItem('user_settings');
    return saved ? JSON.parse(saved) : {
      lastOilChangeDate: new Date().toISOString(),
      maintenanceIntervalDays: 30,
      currency: 'VND',
      language: 'vi'
    };
  });

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('fuel_logs', JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem('user_settings', JSON.stringify(settings));
  }, [settings]);

  // Derived state
  const monthlyStats = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const monthLogs = logs.filter(log => {
      const d = new Date(log.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    return {
      totalSpent: monthLogs.reduce((sum, log) => sum + log.price, 0),
      totalLiters: monthLogs.reduce((sum, log) => sum + log.liters, 0),
      count: monthLogs.length
    };
  }, [logs]);

  const addLog = (liters: number, price: number, date: string) => {
    const newLog: FuelLog = {
      id: crypto.randomUUID(),
      liters,
      price,
      date
    };
    setLogs([newLog, ...logs]);
  };

  const deleteLog = (id: string) => {
    setLogs(logs.filter(l => l.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] font-sans text-[#1A1A1A] pb-24">
      {/* Header */}
      <header className="bg-white px-6 pt-8 pb-4 sticky top-0 z-20 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tighter">Xăng App</h1>
        </div>
        <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest pb-1">
          {new Date().toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })}
        </div>
      </header>

      <main className="px-5 py-2 max-w-lg mx-auto space-y-4">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Summary Card */}
              <section className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Tháng này</span>
                  <span className="bg-emerald-50 text-emerald-600 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter">Hoạt động</span>
                </div>
                <div className="mb-4">
                  <div className="text-3xl font-black text-gray-900 leading-tight">
                    {formatVND(monthlyStats.totalSpent)}
                  </div>
                  <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1">Tổng chi tiêu nhiên liệu</div>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-50">
                  <div>
                    <div className="text-lg font-black text-gray-800">{monthlyStats.totalLiters.toFixed(1)}L</div>
                    <div className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Nhiên liệu</div>
                  </div>
                  <div>
                    <div className="text-lg font-black text-gray-800">{monthlyStats.count} lần</div>
                    <div className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Số lần đổ</div>
                  </div>
                </div>
              </section>

              {/* Quick Add Fuel Card */}
              <section className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm ring-4 ring-emerald-500/5">
                <h2 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Đổ xăng nhanh</h2>
                <QuickAddForm onAdd={addLog} />
              </section>

              {/* Maintenance Reminder */}
              <MaintenanceCard settings={settings} onUpdate={() => setActiveTab('settings')} />
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-semibold text-gray-500">Tất cả lần đổ xăng</span>
              </div>
              {logs.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-[24px] border border-dashed border-gray-200">
                  <p className="text-gray-400">Chưa có dữ liệu</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {logs.map((log) => (
                    <HistoryItem key={log.id} log={log} onDelete={deleteLog} />
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <section className="space-y-4">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-2">Bảo trì</h3>
                <div className="bg-white rounded-[24px] overflow-hidden shadow-sm border border-gray-50 divide-y divide-gray-50">
                  <div className="p-4 flex justify-between items-center">
                    <div>
                      <p className="text-sm font-medium">Lần thay dầu cuối</p>
                      <p className="text-xs text-gray-400">{new Date(settings.lastOilChangeDate).toLocaleDateString('vi-VN')}</p>
                    </div>
                    <button 
                      onClick={() => setSettings(s => ({ ...s, lastOilChangeDate: new Date().toISOString() }))}
                      className="text-[#10b981] text-xs font-bold bg-green-50 px-3 py-1.5 rounded-full"
                    >
                      Cập nhật
                    </button>
                  </div>
                  <div className="p-4 flex justify-between items-center">
                    <div>
                      <p className="text-sm font-medium">Khoảng cách bảo trì</p>
                      <p className="text-xs text-gray-400">{settings.maintenanceIntervalDays} ngày</p>
                    </div>
                    <select 
                      value={settings.maintenanceIntervalDays}
                      onChange={(e) => setSettings(s => ({ ...s, maintenanceIntervalDays: Number(e.target.value) }))}
                      className="text-sm font-bold bg-transparent focus:outline-none"
                    >
                      <option value="30">30 ngày</option>
                      <option value="60">60 ngày</option>
                      <option value="90">90 ngày</option>
                    </select>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-2">Dữ liệu</h3>
                <div className="bg-white rounded-[24px] overflow-hidden shadow-sm border border-gray-50">
                  <button 
                    onClick={() => { if(confirm('Xóa hết dữ liệu?')) setLogs([]); }}
                    className="w-full p-4 flex justify-between items-center text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <span className="text-sm font-medium">Đặt lại dữ liệu</span>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </section>

              <div className="text-center pt-8">
                <p className="text-xs text-gray-400">Phiên bản 1.0.0 • FuelTracker VN</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 h-24 bg-white border-t border-gray-100 flex justify-around items-center px-6 pb-4 z-40">
        <NavButton active={activeTab === 'home'} onClick={() => setActiveTab('home')} icon={<Home />} label="Trang chủ" />
        <NavButton active={activeTab === 'history'} onClick={() => setActiveTab('history')} icon={<History />} label="Lịch sử" />
        <NavButton active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={<Settings />} label="Cài đặt" />
        {/* Bottom Notch Mockup */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-gray-200 rounded-full"></div>
      </nav>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactElement, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all duration-200 ${active ? 'text-emerald-600' : 'text-gray-400'}`}
    >
      <div className={`p-2 rounded-xl transition-all duration-300 ${active ? 'bg-emerald-100 text-emerald-600' : 'bg-transparent'}`}>
        {React.cloneElement(icon, { className: 'w-6 h-6', fill: active ? 'currentColor' : 'none' })}
      </div>
      <span className="text-[9px] font-black uppercase tracking-widest leading-none">{label}</span>
    </button>
  );
}

function QuickAddForm({ onAdd }: { onAdd: (l: number, p: number, d: string) => void }) {
  const [liters, setLiters] = useState('');
  const [price, setPrice] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [showToast, setShowToast] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!liters || !price) return;
    onAdd(Number(liters), Number(price), new Date(date).toISOString());
    setLiters('');
    setPrice('');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="space-y-1">
          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Số Lít</label>
          <div className="relative">
            <input 
              type="number" 
              step="0.1" 
              placeholder="2.5" 
              autoFocus
              required
              value={liters}
              onChange={(e) => setLiters(e.target.value)}
              className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 text-lg font-black text-gray-800 focus:ring-2 focus:ring-emerald-500 outline-none transition-all pr-8"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 font-black uppercase">L</span>
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Thành tiền</label>
          <div className="relative">
            <input 
              type="number" 
              placeholder="50000" 
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 text-lg font-black text-gray-800 focus:ring-2 focus:ring-emerald-500 outline-none transition-all pr-8"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 font-black">đ</span>
          </div>
        </div>
      </div>
      <div className="flex justify-between items-center mb-4 px-1">
        <div className="flex items-center gap-1 text-emerald-600">
          <Plus className="w-3 h-3" />
          <span className="text-[10px] font-black uppercase tracking-widest leading-none">
            {new Date(date).toLocaleDateString('vi-VN')}
          </span>
        </div>
        <input 
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-transparent border-none p-0 focus:ring-0 cursor-pointer text-right"
        />
      </div>
      <motion.button 
        whileTap={{ scale: 0.95 }}
        type="submit"
        className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-4 rounded-xl shadow-lg shadow-emerald-500/20 transition-all text-[11px] uppercase tracking-widest"
      >
        + Lưu lần đổ xăng
      </motion.button>

      <AnimatePresence>
        {showToast && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-[#1A1A1A] text-white px-4 py-2 rounded-full text-xs font-bold shadow-xl flex items-center gap-2 z-50 whitespace-nowrap"
          >
            Đã lưu ✅
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}

function MaintenanceCard({ settings, onUpdate }: { settings: UserSettings, onUpdate: () => void }) {
  const nextChangeDate = new Date(settings.lastOilChangeDate);
  nextChangeDate.setDate(nextChangeDate.getDate() + settings.maintenanceIntervalDays);
  
  const diffDays = Math.ceil((nextChangeDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
  const isOverdue = diffDays < 0;

  return (
    <section className="bg-orange-50 rounded-2xl p-4 border border-orange-100 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600">
          <PenTool className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <p className="text-xs font-black text-orange-900 uppercase tracking-tighter leading-tight">
            Thay dầu máy
          </p>
          <p className="text-[11px] text-orange-700 font-bold">
            {isOverdue ? 'Đã quá hạn!' : `Còn ${diffDays} ngày nữa`}
          </p>
        </div>
      </div>
      <button 
        onClick={onUpdate}
        className="bg-white text-orange-600 text-[10px] font-black px-3 py-1.5 rounded-lg border border-orange-200 shadow-sm uppercase tracking-widest ml-2"
      >
        Cập nhật
      </button>
    </section>
  );
}

interface HistoryItemProps {
  log: FuelLog;
  onDelete: (id: string) => void;
}

const HistoryItem: React.FC<HistoryItemProps> = ({ log, onDelete }) => {
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-white rounded-2xl p-4 flex items-center justify-between shadow-sm group border border-gray-50"
    >
      <div className="flex items-center gap-4">
        <div className="flex flex-col">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            {new Date(log.date).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })}
          </span>
          <span className="font-bold text-sm">Đổ xăng</span>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <div className="font-black text-emerald-600 text-base">{formatVND(log.price)}</div>
          <div className="text-[9px] text-gray-400 font-black uppercase tracking-widest">{log.liters.toFixed(1)}L</div>
        </div>
        <button 
          onClick={() => onDelete(log.id)}
          className="p-2 text-gray-200 hover:text-red-400 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
};

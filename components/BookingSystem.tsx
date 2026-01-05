
import React, { useState } from 'react';
import { Resource, Booking, User, ResourceType } from '../types';
import { api } from '../services/api';

interface BookingSystemProps {
  resources: Resource[];
  bookings: Booking[];
  setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  addLog: (action: string, details: string, level?: 'INFO' | 'WARN' | 'ERROR') => void;
  user: User;
}

const BookingSystem: React.FC<BookingSystemProps> = ({ resources, bookings, setBookings, addLog, user }) => {
  const [selectedResourceId, setSelectedResourceId] = useState<string>(resources[0]?.id || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newBooking, setNewBooking] = useState({
    title: '',
    startTime: '',
    duration: '60'
  });

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBooking.title || !newBooking.startTime || isSubmitting) return;

    setIsSubmitting(true);
    const start = new Date(newBooking.startTime).getTime();
    const end = start + (parseInt(newBooking.duration) * 60000);

    // Conflict detection
    const conflict = bookings.find(b => 
      b.resourceId === selectedResourceId && 
      ((start >= b.startTime && start < b.endTime) || (end > b.startTime && end <= b.endTime))
    );

    if (conflict) {
      alert('Conflict detected! This resource is already booked for this time period.');
      addLog('Booking Failed', `Conflict for resource ${selectedResourceId} at ${new Date(start).toLocaleString()}`, 'WARN');
      setIsSubmitting(false);
      return;
    }

    const booking: Booking = {
      id: `bk-${Math.random().toString(36).substr(2, 5)}`,
      resourceId: selectedResourceId,
      userId: user.id,
      title: newBooking.title,
      startTime: start,
      endTime: end
    };

    try {
      await api.bookings.create(booking);
      setBookings(prev => [...prev, booking]);
      addLog('Resource Booked', `Booked ${selectedResourceId} for ${newBooking.title}`);
      setNewBooking({ title: '', startTime: '', duration: '60' });
    } catch (err) {
      addLog('API Error', 'Failed to persist booking to database', 'ERROR');
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteBooking = async (id: string) => {
    const booking = bookings.find(b => b.id === id);
    if (!booking) return;
    
    await api.bookings.delete(id);
    setBookings(prev => prev.filter(b => b.id !== id));
    addLog('Booking Cancelled', `Cancelled ${booking.title} for ${booking.resourceId}`);
  };

  const getResourceIcon = (type: ResourceType) => {
    switch (type) {
      case ResourceType.ROOM: return (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
      );
      case ResourceType.VEHICLE: return (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h8a2 2 0 012 2v9a2 2 0 01-2 2H8a2 2 0 01-2-2V9a2 2 0 012-2zM8 7V5a2 2 0 012-2h4a2 2 0 012 2v2M9 12h.01M15 12h.01M12 15h.01M12 18h.01" /></svg>
      );
      default: return (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" /></svg>
      );
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Booking Form */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-fit lg:sticky lg:top-8">
        <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
          <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
          Reserve Resource
        </h3>
        <form onSubmit={handleBookingSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Select Asset</label>
            <div className="grid grid-cols-1 gap-2">
              {resources.map(res => (
                <button
                  key={res.id}
                  type="button"
                  onClick={() => setSelectedResourceId(res.id)}
                  className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                    selectedResourceId === res.id 
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700' 
                    : 'border-slate-100 hover:border-slate-200 text-slate-600'
                  }`}
                >
                  {getResourceIcon(res.type)}
                  <span className="font-medium text-sm">{res.name}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Purpose</label>
            <input 
              type="text" 
              required
              value={newBooking.title}
              onChange={e => setNewBooking(prev => ({ ...prev, title: e.target.value }))}
              placeholder="e.g. Weekly Sync"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Start Time</label>
            <input 
              type="datetime-local" 
              required
              value={newBooking.startTime}
              onChange={e => setNewBooking(prev => ({ ...prev, startTime: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Duration (Min)</label>
            <select 
              value={newBooking.duration}
              onChange={e => setNewBooking(prev => ({ ...prev, duration: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            >
              <option value="30">30 Minutes</option>
              <option value="60">1 Hour</option>
              <option value="120">2 Hours</option>
              <option value="240">4 Hours</option>
            </select>
          </div>
          <button 
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg disabled:opacity-50"
          >
            {isSubmitting ? 'Processing...' : 'Confirm Booking'}
          </button>
        </form>
      </div>

      {/* Booking List */}
      <div className="lg:col-span-2 space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-bold text-slate-800">Upcoming Reservations</h3>
          <span className="text-sm text-slate-500">{bookings.length} Scheduled</span>
        </div>
        
        {bookings.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            </div>
            <p className="text-slate-400 font-medium">No bookings scheduled yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.sort((a,b) => a.startTime - b.startTime).map(booking => {
              const res = resources.find(r => r.id === booking.resourceId);
              return (
                <div key={booking.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between group hover:border-indigo-200 transition-all">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      res?.type === ResourceType.ROOM ? 'bg-indigo-50 text-indigo-600' :
                      res?.type === ResourceType.VEHICLE ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                    }`}>
                      {getResourceIcon(res?.type || ResourceType.EQUIPMENT)}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800">{booking.title}</h4>
                      <div className="flex items-center gap-3 text-sm text-slate-500">
                        <span>{res?.name}</span>
                        <span>•</span>
                        <span>{new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => deleteBooking(booking.id)}
                    className="p-2 text-slate-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingSystem;

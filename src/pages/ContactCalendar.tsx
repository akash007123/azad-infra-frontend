import React, { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { EventClickArg } from '@fullcalendar/core';
import { Eye, AlertCircle, Clock, CheckCircle } from 'lucide-react';
// import Header2 from '@/components/layout/Header2';
// import '../styles/calendar.css';

interface Contact {
  _id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  status: 'new' | 'in-progress' | 'resolved';
  createdAt: string;
}

interface ContactCalendarProps {
  contacts: Contact[];
  onView?: (contact: Contact) => void;
}

const ContactCalendar: React.FC<ContactCalendarProps> = ({ contacts, onView }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    // No need to fetch contacts since they're passed as props
    setLoading(false);
  }, []);

  const getStatusColor = (status: Contact['status']) => {
    switch (status) {
      case 'new':
        return {
          bg: 'bg-blue-100 dark:bg-blue-900/30',
          text: 'text-blue-800 dark:text-blue-200',
          border: 'border-blue-200 dark:border-blue-800',
          icon: <AlertCircle className="w-4 h-4" />
        };
      case 'in-progress':
        return {
          bg: 'bg-yellow-100 dark:bg-yellow-900/30',
          text: 'text-yellow-800 dark:text-yellow-200',
          border: 'border-yellow-200 dark:border-yellow-800',
          icon: <Clock className="w-4 h-4" />
        };
      case 'resolved':
        return {
          bg: 'bg-green-100 dark:bg-green-900/30',
          text: 'text-green-800 dark:text-green-200',
          border: 'border-green-200 dark:border-green-800',
          icon: <CheckCircle className="w-4 h-4" />
        };
      default:
        return {
          bg: 'bg-gray-100 dark:bg-gray-900/30',
          text: 'text-gray-800 dark:text-gray-200',
          border: 'border-gray-200 dark:border-gray-800',
          icon: null
        };
    }
  };

  const getEvents = () => {
    return contacts.map(contact => {
      const statusColors = getStatusColor(contact.status);
      return {
        id: contact._id,
        title: contact.name,
        start: contact.createdAt,
        backgroundColor: 'transparent',
        borderColor: 'transparent',
        classNames: ['contact-event'],
        extendedProps: {
          contact,
          statusColors
        }
      };
    });
  };

  const handleEventClick = (info: EventClickArg) => {
    const contact = info.event.extendedProps.contact as Contact;
    setSelectedContact(contact);
    setIsModalOpen(true);
    if (onView) {
      onView(contact);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-business-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-800 p-4 rounded-md">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <>
      {/* <div className='mb-5'><Header2/></div> */}
      
      <div className="bg-white dark:bg-business-900 rounded-lg shadow-sm border border-gray-200 dark:border-business-700 p-4">
        <div className="mb-4 text-center">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Contact Calendar</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            View all contacts organized by date with their current status
          </p>
        </div>

        <style>
          {`
            .fc-event {
              border: none !important;
              background: transparent !important;
              padding: 2px !important;
            }
            .fc-event-main {
              padding: 0 !important;
            }
            .fc-daygrid-event {
              margin: 1px 0 !important;
            }
            .fc-daygrid-day-events {
              padding: 2px !important;
            }
            .contact-event {
              margin: 1px 0 !important;
            }
            .fc-theme-standard td, .fc-theme-standard th {
              border-color: rgba(156, 163, 175, 0.2) !important;
            }
            .fc-theme-standard .fc-scrollgrid {
              border-color: rgba(156, 163, 175, 0.2) !important;
            }
            .fc .fc-daygrid-day.fc-day-today {
              background-color: rgba(59, 130, 246, 0.05) !important;
            }
            .fc .fc-button-primary {
              background-color: #3B82F6 !important;
              border-color: #3B82F6 !important;
            }
            .fc .fc-button-primary:hover {
              background-color: #2563EB !important;
              border-color: #2563EB !important;
            }
            .fc .fc-button-primary:disabled {
              background-color: #93C5FD !important;
              border-color: #93C5FD !important;
            }
            .fc .fc-button-primary:not(:disabled).fc-button-active,
            .fc .fc-button-primary:not(:disabled):active {
              background-color: #1D4ED8 !important;
              border-color: #1D4ED8 !important;
            }
            .fc .fc-col-header-cell {
              background-color: #F9FAFB !important;
            }
            .dark .fc .fc-col-header-cell {
              background-color: #1F2937 !important;
            }
          `}
        </style>

        <div className="calendar-container">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            events={getEvents()}
            eventClick={handleEventClick}
            height="auto"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay'
            }}
            views={{
              timeGridWeek: {
                titleFormat: { year: 'numeric', month: 'long', day: 'numeric' },
                slotLabelFormat: { hour: 'numeric', minute: '2-digit', meridiem: 'short' }
              },
              timeGridDay: {
                titleFormat: { year: 'numeric', month: 'long', day: 'numeric' },
                slotLabelFormat: { hour: 'numeric', minute: '2-digit', meridiem: 'short' }
              }
            }}
            eventTimeFormat={{
              hour: 'numeric',
              minute: '2-digit',
              meridiem: 'short'
            }}
            slotMinTime="08:00:00"
            slotMaxTime="20:00:00"
            allDaySlot={true}
            slotDuration="00:30:00"
            expandRows={true}
            stickyHeaderDates={true}
            dayMaxEvents={true}
            eventContent={(eventInfo) => {
              const { contact, statusColors } = eventInfo.event.extendedProps;
              return (
                <div className={`p-2 rounded-md ${statusColors.bg} ${statusColors.border} border`}>
                  <div className="flex items-center gap-2">
                    {statusColors.icon}
                    <div className="flex-1 min-w-0">
                      <div className={`font-medium ${statusColors.text} truncate`}>
                        {contact.name}
                      </div>
                      <div className={`text-xs ${statusColors.text} opacity-75 truncate`}>
                        {contact.service}
                      </div>
                    </div>
                  </div>
                </div>
              );
            }}
          />
        </div>

        {/* Legend */}
        <div className="mt-4 flex flex-wrap gap-4">
          {(['new', 'in-progress', 'resolved'] as const).map((status) => {
            const colors = getStatusColor(status);
            return (
              <div key={status} className="flex items-center">
                <div className={`w-4 h-4 rounded-full ${colors.bg} ${colors.border} border flex items-center justify-center`}>
                  {colors.icon}
                </div>
                <span className={`ml-2 text-sm ${colors.text} capitalize`}>{status}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* View Modal */}
      {isModalOpen && selectedContact && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-business-900 rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-business-700">
            <div className="flex justify-between items-start mb-6">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-business-600 to-business-400 bg-clip-text text-transparent">
                Contact Details
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-gray-50 dark:bg-business-800">
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Name</label>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{selectedContact.name}</p>
                </div>
                <div className="p-4 rounded-lg bg-gray-50 dark:bg-business-800">
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Email</label>
                  <p className="text-lg text-gray-900 dark:text-white">{selectedContact.email}</p>
                </div>
                {selectedContact.phone && (
                  <div className="p-4 rounded-lg bg-gray-50 dark:bg-business-800">
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Phone</label>
                    <p className="text-lg text-gray-900 dark:text-white">{selectedContact.phone}</p>
                  </div>
                )}
              </div>
              
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-gray-50 dark:bg-business-800">
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Service</label>
                  <p className="text-lg capitalize text-gray-900 dark:text-white">{selectedContact.service}</p>
                </div>
                <div className="p-4 rounded-lg bg-gray-50 dark:bg-business-800">
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Status</label>
                  <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedContact.status).bg} ${getStatusColor(selectedContact.status).text}`}>
                    {getStatusColor(selectedContact.status).icon}
                    <span className="ml-1 capitalize">{selectedContact.status}</span>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-gray-50 dark:bg-business-800">
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Date</label>
                  <p className="text-lg text-gray-900 dark:text-white">{new Date(selectedContact.createdAt).toLocaleString()}</p>
                </div>
              </div>
              
              <div className="md:col-span-2">
                <div className="p-4 rounded-lg bg-gray-50 dark:bg-business-800">
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Message</label>
                  <div className="bg-white dark:bg-business-900 p-4 rounded-lg border border-gray-200 dark:border-business-700">
                    <p className="whitespace-pre-wrap leading-relaxed text-gray-900 dark:text-white">{selectedContact.message}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-2 bg-gray-200 dark:bg-business-700 rounded-lg hover:bg-gray-300 dark:hover:bg-business-600 transition-colors"
              >
                Close
              </button>
              <button
                className="px-6 py-2 bg-business-600 text-white rounded-lg hover:bg-business-700 transition-colors"
              >
                Mark as Resolved
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ContactCalendar; 
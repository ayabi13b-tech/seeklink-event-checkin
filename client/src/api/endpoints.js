import api from "./axios";

export const loginRequest = (username, password) =>
  api.post("/login", { username, password });

export const getDashboardStats = () => api.get("/dashboard-stats");

export const uploadExcel = (file, onUploadProgress) => {
  const formData = new FormData();
  formData.append("file", file);
  return api.post("/upload-excel", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress
  });
};

export const generateQR = (attendeeId) => api.post("/generate-qr", { attendeeId });

export const getAttendees = (params) => api.get("/attendees", { params });

export const getAttendee = (id) => api.get(`/attendee/${id}`);

export const manualCheckin = (query) => api.post("/manual-checkin", { query });

export const scannerCheckin = (qrToken) => api.post("/checkin", { qrToken });

export const sendEmails = (attendeeIds) => api.post("/send-emails", { attendeeIds });

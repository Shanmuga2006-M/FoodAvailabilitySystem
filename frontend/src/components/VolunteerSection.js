import React, { useState, useRef } from 'react';
import { useFoodData } from '../context/FoodDataContext';
import './VolunteerSection.css';

const ID_TYPES = ['Aadhaar Card', 'PAN Card', 'Voter ID', 'Driving License', 'Passport'];
const VEHICLE_TYPES = ['Bicycle', 'Two-wheeler', 'Car', 'Auto-rickshaw', 'On Foot', 'Other'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function VolunteerSection({ user }) {
  const { volunteerProfile, registerVolunteer } = useFoodData();

  const [form, setForm] = useState({
    fullName: '', age: '', phone: '', email: user?.email || '',
    idType: '', idNumber: '', address: '',
    availability: [], vehicleType: '',
  });

  // ID proof file upload — stored as object URL (client-side only, no backend upload)
  const [idProofFile, setIdProofFile] = useState(null);
  const [idProofPreview, setIdProofPreview] = useState(null);
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const toggleDay = (day) => {
    setForm((prev) => ({
      ...prev,
      availability: prev.availability.includes(day)
        ? prev.availability.filter((d) => d !== day)
        : [...prev.availability, day],
    }));
  };

  // ID proof file handler — read locally via URL.createObjectURL(), no upload
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIdProofFile(file);
    // MOCKED: createObjectURL gives a local preview; no file is uploaded to any server.
    const localUrl = URL.createObjectURL(file);
    setIdProofPreview(localUrl);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (parseInt(form.age) < 18) {
      alert('You must be at least 18 years old to volunteer.');
      return;
    }
    const volunteerId = 'VOL-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    // Register volunteer in shared Context (session-only, no Firestore)
    registerVolunteer({
      ...form,
      volunteerId,
      idProofFileName: idProofFile?.name || null,
      // idProofPreview URL is intentionally NOT stored in Context to avoid large state;
      // the component keeps it in local state only.
      registeredAt: Date.now(),
    });
  };

  const resetForm = () => {
    setForm({
      fullName: '', age: '', phone: '', email: user?.email || '',
      idType: '', idNumber: '', address: '',
      availability: [], vehicleType: '',
    });
    setIdProofFile(null);
    if (idProofPreview) {
      URL.revokeObjectURL(idProofPreview); // clean up blob URL
      setIdProofPreview(null);
    }
  };

  // ── Success / already registered view ───────────────────────────────────
  if (volunteerProfile) {
    return (
      <section className="section volunteer-section" id="volunteer">
        <div className="section-header">
          <span className="section-icon">🚴</span>
          <h2>Volunteer With Us</h2>
        </div>
        <div className="volunteer-success">
          <div className="success-icon">🎉</div>
          <h3>Registration Complete!</h3>
          <p>
            Thank you, <strong>{volunteerProfile.fullName}</strong>. You're now part of the FoodShare delivery team.
          </p>
          <div className="volunteer-id-card">
            <span className="vid-label">Your Volunteer ID</span>
            <span className="vid-number">{volunteerProfile.volunteerId}</span>
          </div>
          {idProofPreview && (
            <div className="id-proof-preview">
              <p className="id-proof-label">📎 ID Proof uploaded: {idProofFile?.name}</p>
              <img
                src={idProofPreview}
                alt="ID proof preview"
                className="id-proof-thumb"
              />
              <p className="id-proof-note">
                Preview only — this file is stored locally in your browser session only, not uploaded to any server.
              </p>
            </div>
          )}
          <p className="success-note">We'll contact you at {volunteerProfile.phone} with delivery assignments.</p>
          <p className="success-note">Scroll down to <strong>Active Duty</strong> to start claiming orders.</p>
          <button className="volunteer-reset-btn" onClick={resetForm}>
            Update Registration
          </button>
        </div>
      </section>
    );
  }

  // ── Registration form ────────────────────────────────────────────────────
  return (
    <section className="section volunteer-section" id="volunteer">
      <div className="section-header">
        <span className="section-icon">🚴</span>
        <h2>Volunteer With Us</h2>
        <p>Join our delivery team — help transport food from donors to those in need</p>
      </div>

      <form className="volunteer-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label>Full Name *</label>
            <input name="fullName" value={form.fullName} onChange={handleChange} placeholder="e.g., Ravi Kumar" required />
          </div>

          <div className="form-group">
            <label>Age *</label>
            <input name="age" type="number" min="18" max="80" value={form.age} onChange={handleChange} placeholder="Must be 18+" required />
          </div>

          <div className="form-group">
            <label>Phone Number *</label>
            <input name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" required />
          </div>

          <div className="form-group">
            <label>Email *</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="ravi@email.com" required />
          </div>

          <div className="form-group">
            <label>Government ID Type *</label>
            <select name="idType" value={form.idType} onChange={handleChange} required>
              <option value="">Select ID type</option>
              {ID_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>ID Number *</label>
            <input name="idNumber" value={form.idNumber} onChange={handleChange} placeholder="e.g., XXXX-XXXX-1234" required />
          </div>

          {/* ID Proof file upload — client-side only, no backend */}
          <div className="form-group full-width">
            <label>ID Proof Upload *</label>
            <div
              className={`file-drop-zone ${idProofFile ? 'has-file' : ''}`}
              onClick={() => fileInputRef.current?.click()}
            >
              {idProofPreview ? (
                <div className="file-preview">
                  <img src={idProofPreview} alt="ID preview" className="id-thumb" />
                  <span className="file-name">{idProofFile?.name}</span>
                </div>
              ) : (
                <>
                  <span className="file-drop-icon">📎</span>
                  <span className="file-drop-text">Click to upload ID proof image</span>
                  <span className="file-drop-hint">JPG, PNG — stored locally in your browser only (no server upload)</span>
                </>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf"
              style={{ display: 'none' }}
              onChange={handleFileChange}
              required
            />
          </div>

          <div className="form-group full-width">
            <label>Address *</label>
            <input name="address" value={form.address} onChange={handleChange} placeholder="Full residential address" required />
          </div>

          <div className="form-group">
            <label>Vehicle Type *</label>
            <select name="vehicleType" value={form.vehicleType} onChange={handleChange} required>
              <option value="">Select vehicle</option>
              {VEHICLE_TYPES.map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>Availability *</label>
            <div className="day-chips">
              {DAYS.map((day) => (
                <button
                  key={day}
                  type="button"
                  className={`day-chip ${form.availability.includes(day) ? 'active' : ''}`}
                  onClick={() => toggleDay(day)}
                >
                  {day.substring(0, 3)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="volunteer-submit"
          disabled={form.availability.length === 0 || !idProofFile}
        >
          🚴 Register as Volunteer
        </button>
      </form>
    </section>
  );
}

import React, { useState } from 'react';

function AddCustomerModal({ onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    address: '',
    address2: '',
    district: '',
    city: '',
    postal_code: '',
    phone: '',
    store_id: '1'
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validate = () => {
    const newErrors = {};

    // Required fields
    if (!formData.first_name.trim()) {
      newErrors.first_name = 'First name is required';
    } else if (formData.first_name.length > 45) {
      newErrors.first_name = 'First name must be 45 characters or less';
    }

    if (!formData.last_name.trim()) {
      newErrors.last_name = 'Last name is required';
    } else if (formData.last_name.length > 45) {
      newErrors.last_name = 'Last name must be 45 characters or less';
    }

    if (formData.email && formData.email.length > 50) {
      newErrors.email = 'Email must be 50 characters or less';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }

    if (!formData.district.trim()) {
      newErrors.district = 'District is required';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone is required';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);

    try {
      await onSubmit(formData);
      // Modal will be closed by parent component on success
    } catch (err) {
      console.error('Error submitting form:', err);
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add New Customer</h2>
          <button className="modal-close" onClick={onClose} disabled={submitting}>
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Personal Information */}
          <h4 style={{ marginBottom: '1rem', color: '#2c3e50' }}>Personal Information</h4>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group">
              <label className="form-label">
                First Name <span style={{ color: '#e74c3c' }}>*</span>
              </label>
              <input
                type="text"
                name="first_name"
                className="form-input"
                value={formData.first_name}
                onChange={handleChange}
                disabled={submitting}
              />
              {errors.first_name && <div className="form-error">{errors.first_name}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">
                Last Name <span style={{ color: '#e74c3c' }}>*</span>
              </label>
              <input
                type="text"
                name="last_name"
                className="form-input"
                value={formData.last_name}
                onChange={handleChange}
                disabled={submitting}
              />
              {errors.last_name && <div className="form-error">{errors.last_name}</div>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              name="email"
              className="form-input"
              value={formData.email}
              onChange={handleChange}
              disabled={submitting}
            />
            {errors.email && <div className="form-error">{errors.email}</div>}
          </div>

          {/* Address Information */}
          <h4 style={{ marginTop: '1.5rem', marginBottom: '1rem', color: '#2c3e50' }}>
            Address Information
          </h4>

          <div className="form-group">
            <label className="form-label">
              Address Line 1 <span style={{ color: '#e74c3c' }}>*</span>
            </label>
            <input
              type="text"
              name="address"
              className="form-input"
              value={formData.address}
              onChange={handleChange}
              disabled={submitting}
            />
            {errors.address && <div className="form-error">{errors.address}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Address Line 2</label>
            <input
              type="text"
              name="address2"
              className="form-input"
              value={formData.address2}
              onChange={handleChange}
              disabled={submitting}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group">
              <label className="form-label">
                District <span style={{ color: '#e74c3c' }}>*</span>
              </label>
              <input
                type="text"
                name="district"
                className="form-input"
                value={formData.district}
                onChange={handleChange}
                disabled={submitting}
              />
              {errors.district && <div className="form-error">{errors.district}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">
                City <span style={{ color: '#e74c3c' }}>*</span>
              </label>
              <input
                type="text"
                name="city"
                className="form-input"
                value={formData.city}
                onChange={handleChange}
                disabled={submitting}
              />
              {errors.city && <div className="form-error">{errors.city}</div>}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Postal Code</label>
              <input
                type="text"
                name="postal_code"
                className="form-input"
                value={formData.postal_code}
                onChange={handleChange}
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Phone <span style={{ color: '#e74c3c' }}>*</span>
              </label>
              <input
                type="tel"
                name="phone"
                className="form-input"
                value={formData.phone}
                onChange={handleChange}
                disabled={submitting}
              />
              {errors.phone && <div className="form-error">{errors.phone}</div>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Store</label>
            <select
              name="store_id"
              className="form-select"
              value={formData.store_id}
              onChange={handleChange}
              disabled={submitting}
            >
              <option value="1">Store 1</option>
              <option value="2">Store 2</option>
            </select>
          </div>

          {/* Form Actions */}
          <div style={{
            marginTop: '1.5rem',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '0.5rem'
          }}>
            <button
              type="button"
              className="btn"
              onClick={onClose}
              disabled={submitting}
              style={{ backgroundColor: '#95a5a6', color: 'white' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-success"
              disabled={submitting}
            >
              {submitting ? 'Adding...' : 'Add Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddCustomerModal;

import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Plus,
  Edit,
  Users,
  Bed,
  Bath,
  Trash2,
  ImagePlus,
  MapPin,
} from 'lucide-react';
import { supabase } from '../../config/supabaseClient';

const BUCKET_NAME = 'property-images';

const emptyForm = {
  title: '',
  city: '',
  location: '',
  type: 'Apartment',
  price: 150,
  beds: 1,
  baths: 1,
  guests: 2,
  status: 'Active',
  description: '',
  images: '',
};

const getImages = (images) => {
  if (Array.isArray(images)) {
    return images.filter(Boolean);
  }

  return String(images || '')
    .split(/\s+/)
    .filter(Boolean);
};

export default function HostProperties(props) {
  const context = useOutletContext() || {};

  const properties = props.properties || context.properties || [];
  const setProperties = props.setProperties || context.setProperties;
  const showToast = props.showToast || context.showToast;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);
  const [form, setForm] = useState(emptyForm);

  const notify = (message, type = 'success') => {
    showToast?.(message, type);
  };

  // Ensure properties populate from Supabase if parent passes an empty list
  useEffect(() => {
    async function loadInitialProperties() {
      if (!properties || properties.length === 0) {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) return;

          const { data, error } = await supabase
            .from('properties')
            .select('*')
            .eq('host_id', user.id)
            .order('created_at', { ascending: false });

          if (!error && data && typeof setProperties === 'function') {
            setProperties(data);
          }
        } catch (err) {
          console.error('Initial load error:', err);
        }
      }
    }
    loadInitialProperties();
  }, []);

  const handleOpenModal = (property = null) => {
    setEditingProperty(property);

    if (property) {
      setForm({
        ...emptyForm,
        title: property.name || property.title || '',
        city: property.city || '',
        location: property.location || '',
        type: property.type || 'Apartment',
        price: property.price ?? 150,
        beds: property.bedrooms ?? property.beds ?? 1,
        baths: property.bathrooms ?? property.baths ?? 1,
        guests: property.guests ?? 2,
        status: property.status || 'Active',
        description: property.description || '',
        images: getImages(property.images || property.image_url).join(' '),
      });
    } else {
      setForm({ ...emptyForm });
    }

    setSelectedImages([]);
    setIsModalOpen(true);
  };

  const handleImageSelection = (e) => {
    const files = Array.from(e.target.files || []);
    const validImages = files.filter((file) =>
      file.type.startsWith('image/')
    );

    setSelectedImages((previous) => [...previous, ...validImages]);
    e.target.value = '';
  };

  const handleRemoveSelectedImage = (indexToRemove) => {
    setSelectedImages((previous) =>
      previous.filter((_, index) => index !== indexToRemove)
    );
  };

  const uploadImages = async (user) => {
    const uploadedUrls = [];

    for (const file of selectedImages) {
      const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const filePath = `${user.id}/${crypto.randomUUID()}-${safeFileName}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(filePath, file, {
          contentType: file.type,
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(filePath);

      uploadedUrls.push(data.publicUrl);
    }

    return uploadedUrls;
  };

  const handleToggleStatus = async (property) => {
    const nextStatus =
      property.status === 'Active' ? 'Unpublished' : 'Active';

    try {
      const { error } = await supabase
        .from('properties')
        .update({ status: nextStatus })
        .eq('id', property.id);

      if (error) throw error;

      if (typeof setProperties === 'function') {
        setProperties((previous) =>
          previous.map((item) =>
            item.id === property.id
              ? { ...item, status: nextStatus }
              : item
          )
        );
      }

      notify(`Property status updated to ${nextStatus}`);
    } catch (err) {
      notify(`Error updating property: ${err.message}`, 'error');
    }
  };

  const handleDeleteProperty = async (property) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${property.name || property.title}"? This cannot be undone.`
    );

    if (!confirmed) return;

    try {
      const { error } = await supabase
        .from('properties')
        .delete()
        .eq('id', property.id);

      if (error) throw error;

      if (typeof setProperties === 'function') {
        setProperties((previous) =>
          previous.filter((item) => item.id !== property.id)
        );
      }

      notify('Property deleted successfully');
    } catch (err) {
      notify(`Error deleting property: ${err.message}`, 'error');
    }
  };

  const handleSaveProperty = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error('User session not found.');

      const existingImages = getImages(form.images);
      const uploadedImages = await uploadImages(user);
      const allImages = [...existingImages, ...uploadedImages];

      const propertyData = {
        host_id: user.id,
        name: form.title.trim(),
        type: form.type,
        city: form.city.trim(),
        location: form.location.trim(),
        price: Number(form.price),
        bedrooms: Number(form.beds),
        bathrooms: Number(form.baths),
        guests: Number(form.guests),
        status: form.status,
        description: form.description,
        images: allImages.join(' '),
      };

      let savedProperty;

      if (editingProperty) {
        const { data, error } = await supabase
          .from('properties')
          .update(propertyData)
          .eq('id', editingProperty.id)
          .select()
          .single();

        if (error) throw error;

        savedProperty = data;

        if (typeof setProperties === 'function') {
          setProperties((previous) =>
            previous.map((item) =>
              item.id === savedProperty.id ? savedProperty : item
            )
          );
        }

        notify('Property updated successfully');
      } else {
        const { data, error } = await supabase
          .from('properties')
          .insert([propertyData])
          .select()
          .single();

        if (error) throw error;

        savedProperty = data;

        if (typeof setProperties === 'function') {
          setProperties((previous) => [...previous, savedProperty]);
        }

        notify('New property listed successfully');
      }

      setIsModalOpen(false);
      setEditingProperty(null);
      setSelectedImages([]);
      setForm({ ...emptyForm });
    } catch (err) {
      console.error('SAVE ERROR:', err);
      notify(err?.message || 'Error saving property', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="host-container">
      <div className="host-header">
        <div>
          <h2 className="host-title">My Properties</h2>
          <p className="host-subtitle">
            Manage, edit, publish, and delete your rental listings.
          </p>
        </div>

        <button onClick={() => handleOpenModal()} className="btn-primary">
          <Plus className="icon-sm" />
          <span>Add Property</span>
        </button>
      </div>

      <div className="properties-grid">
        {properties.map((property) => {
          const images = getImages(property.images || property.image_url);
          const title = property.name || property.title || 'Untitled property';

          return (
            <div key={property.id} className="property-card">
              <div>
                <div className="property-image-container">
                  <img
                    src={
                      images[0] ||
                      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80'
                    }
                    alt={title}
                    className="property-image"
                  />

                  <span
                    className={`badge-status ${
                      property.status === 'Active'
                        ? 'badge-active'
                        : 'badge-unpublished'
                    }`}
                  >
                    {property.status || 'Active'}
                  </span>

                  <div className="price-overlay">
                    ${property.price}
                    <span className="price-unit"> / night</span>
                  </div>

                  {images.length > 1 && (
                    <span className="photo-count-overlay">
                      {images.length} photos
                    </span>
                  )}
                </div>

                <div className="property-card-body">
                  <h3 className="property-card-title">{title}</h3>

                  <p className="property-location">
                    <MapPin className="icon-xs" />
                    {[property.city, property.location]
                      .filter(Boolean)
                      .join(', ')}
                  </p>

                  <p className="property-type">
                    {property.type || 'Apartment'}
                  </p>

                  <div className="property-amenities">
                    <span className="amenity-item">
                      <Users className="icon-xs" />
                      <span>{property.guests} Guests</span>
                    </span>
                    <span className="amenity-item">
                      <Bed className="icon-xs" />
                      <span>{property.bedrooms ?? property.beds} Beds</span>
                    </span>
                    <span className="amenity-item">
                      <Bath className="icon-xs" />
                      <span>{property.bathrooms ?? property.baths} Baths</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="property-card-footer">
                <button
                  onClick={() => handleToggleStatus(property)}
                  className="btn-text-secondary"
                >
                  {property.status === 'Active' ? 'Unpublish' : 'Publish'}
                </button>

                <div className="card-actions">
                  <button
                    onClick={() => handleOpenModal(property)}
                    className="btn-text-primary"
                  >
                    <Edit className="icon-xs" />
                    <span>Edit</span>
                  </button>

                  <button
                    onClick={() => handleDeleteProperty(property)}
                    className="btn-text-danger"
                  >
                    <Trash2 className="icon-xs" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="host-title">
              {editingProperty ? 'Edit Property' : 'Add Property'}
            </h3>

            <form onSubmit={handleSaveProperty} className="modal-form">
              <div className="form-group">
                <label className="form-label">Property Title</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Property Type</label>
                <select
                  required
                  value={form.type}
                  onChange={(e) =>
                    setForm({ ...form, type: e.target.value })
                  }
                  className="form-select"
                >
                  <option value="Apartment">Apartment</option>
                  <option value="Home">Home</option>
                  <option value="Townhouse">Townhouse</option>
                </select>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Miami"
                    value={form.city}
                    onChange={(e) =>
                      setForm({ ...form, city: e.target.value })
                    }
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Neighborhood / Location</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Downtown"
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-grid-4">
                <div className="form-group">
                  <label className="form-label">Price / night ($)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Bedrooms</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.beds}
                    onChange={(e) =>
                      setForm({ ...form, beds: e.target.value })
                    }
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Bathrooms</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.baths}
                    onChange={(e) =>
                      setForm({ ...form, baths: e.target.value })
                    }
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Guests</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.guests}
                    onChange={(e) =>
                      setForm({ ...form, guests: e.target.value })
                    }
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="form-textarea"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Property Photos</label>

                {getImages(form.images).length > 0 && (
                  <div className="image-preview-grid">
                    {getImages(form.images).map((url, index) => (
                      <div
                        key={`${url}-${index}`}
                        className="image-preview-item"
                      >
                        <img
                          src={url}
                          alt={`Property ${index + 1}`}
                          className="preview-img"
                        />
                      </div>
                    ))}
                  </div>
                )}

                <label className="upload-dropzone">
                  <ImagePlus className="icon-md" />
                  <span>Select multiple images</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageSelection}
                    className="file-input-hidden"
                  />
                </label>

                {selectedImages.length > 0 && (
                  <div className="selected-files-list">
                    <p className="selected-count">
                      New images selected: {selectedImages.length}
                    </p>

                    {selectedImages.map((file, index) => (
                      <div
                        key={`${file.name}-${index}`}
                        className="file-item"
                      >
                        <span className="file-name">{file.name}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSelectedImage(index)}
                          className="btn-remove-file"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <p className="upload-help-text">
                  Select several photos at once. New photos are added to the
                  existing ones when you save.
                </p>
              </div>

              <div className="form-group">
                <label className="form-label">Listing Status</label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value })
                  }
                  className="form-select"
                >
                  <option value="Active">Active</option>
                  <option value="Unpublished">Unpublished</option>
                </select>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-cancel"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading
                    ? 'Saving...'
                    : editingProperty
                    ? 'Save Changes'
                    : 'Save Property'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
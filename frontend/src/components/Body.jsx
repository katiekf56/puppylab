import React, { useEffect, useState } from "react";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5050";

const Body = () => {
  const [puppies, setPuppies] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    breed: "",
    weight_lbs: "",
    vaccinated: false,
  });
  const [editingId, setEditingId] = useState(null);

  // Fetch puppies
  const fetchPuppies = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/puppies`);
      setPuppies(response.data);
    } catch (err) {
      console.error("Error fetching puppies:", err);
    }
  };

  useEffect(() => {
    fetchPuppies();
  }, []);

  // Handle input changes (form + editing)
  const handleChange = (e, id = null) => {
    const { name, value, type, checked } = e.target;

    if (id) {
      setPuppies((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, [name]: type === "checkbox" ? checked : value } : p
        )
      );
    } else {
      setFormData({
        ...formData,
        [name]: type === "checkbox" ? checked : value,
      });
    }
  };

  // Add new puppy
  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        weight_lbs: formData.weight_lbs ? parseFloat(formData.weight_lbs) : null,
      };
      await axios.post(`${BASE_URL}/puppies`, payload);
      setFormData({ name: "", breed: "", weight_lbs: "", vaccinated: false });
      fetchPuppies();
    } catch (err) {
      console.error("Error adding puppy:", err);
    }
  };

  // Update puppy
  const handleSave = async (id) => {
    const puppy = puppies.find((p) => p.id === id);
    await axios.put(`${BASE_URL}/puppies/${id}`, puppy);
    setEditingId(null);
    fetchPuppies();
  };

  // Delete puppy
  const handleDelete = async (id) => {
    await axios.delete(`${BASE_URL}/puppies/${id}`);
    fetchPuppies();
  };

  return (
    <div style={{ backgroundColor: "#d08c5b", padding: "20px", borderRadius: "8px" }}>
      <h2 style={{ textAlign: "center", color: "white" }}>Puppy List</h2>

      <table
        style={{
          width: "100%",
          backgroundColor: "#f5e3d0",
          borderCollapse: "collapse",
          marginBottom: "20px",
        }}
      >
        <thead>
          <tr style={{ backgroundColor: "#c37b45" }}>
            <th>Name</th>
            <th>Breed</th>
            <th>Weight (lbs)</th>
            <th>Vaccinated</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {puppies.map((p) => (
            <tr key={p.id}>
              <td>
                {editingId === p.id ? (
                  <input
                    name="name"
                    value={p.name}
                    onChange={(e) => handleChange(e, p.id)}
                  />
                ) : (
                  p.name
                )}
              </td>
              <td>
                {editingId === p.id ? (
                  <input
                    name="breed"
                    value={p.breed}
                    onChange={(e) => handleChange(e, p.id)}
                  />
                ) : (
                  p.breed
                )}
              </td>
              <td>
                {editingId === p.id ? (
                  <input
                    name="weight_lbs"
                    type="number"
                    value={p.weight_lbs}
                    onChange={(e) => handleChange(e, p.id)}
                  />
                ) : (
                  p.weight_lbs
                )}
              </td>
              <td style={{ textAlign: "center" }}>
                {editingId === p.id ? (
                  <input
                    name="vaccinated"
                    type="checkbox"
                    checked={p.vaccinated}
                    onChange={(e) => handleChange(e, p.id)}
                  />
                ) : p.vaccinated ? (
                  "Yes"
                ) : (
                  "No"
                )}
              </td>
              <td>
                {editingId === p.id ? (
                  <>
                    <button onClick={() => handleSave(p.id)}>Save</button>
                    <button onClick={() => setEditingId(null)}>Cancel</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => setEditingId(p.id)}>Edit</button>
                    <button onClick={() => handleDelete(p.id)}>Delete</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <form
        onSubmit={handleAdd}
        style={{ display: "flex", gap: "10px", alignItems: "center" }}
      >
        <input
          name="name"
          placeholder="Name"
          value={formData.name}
          onChange={handleChange}
          required
        />
        <input
          name="breed"
          placeholder="Breed"
          value={formData.breed}
          onChange={handleChange}
        />
        <input
          name="weight_lbs"
          placeholder="Weight"
          type="number"
          value={formData.weight_lbs}
          onChange={handleChange}
        />
        <label>
          Vaccinated:
          <input
            name="vaccinated"
            type="checkbox"
            checked={formData.vaccinated}
            onChange={handleChange}
          />
        </label>
        <button
          type="submit"
          style={{
            backgroundColor: "lightgreen",
            border: "none",
            padding: "8px 12px",
            borderRadius: "6px",
          }}
        >
          Add Puppy
        </button>
      </form>
    </div>
  );
};

export default Body;

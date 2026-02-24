import React, { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = "http://127.0.0.1:5000";

function App() {
  const [form, setForm] = useState({
    name: "",
    demo_requested: false,
    registration: false,
    enquiry: false,
    price_checked: false,
    lead_source: "event",
    days_since_enquiry: 0
  });

  const [result, setResult] = useState(null);
  const [leads, setLeads] = useState([]);

  const getPriorityColor = (priority) => {
    if (priority === "HOT") return "danger";
    if (priority === "WARM") return "warning";
    return "secondary";
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const submitLead = async () => {
    const res = await axios.post(`${API_BASE}/api/v1/leads/evaluate`, form);
    setResult(res.data);
    fetchLeads();
  };

  const fetchLeads = async () => {
    const res = await axios.get(`${API_BASE}/api/v1/leads`);
    setLeads(res.data);
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  return (
    <div className="container mt-4">
      <h2 className="mb-4">LeadSenseAI Dashboard</h2>

      <div className="card p-3 mb-4 shadow">
        <input
          className="form-control mb-2"
          placeholder="Lead Name"
          name="name"
          onChange={handleChange}
        />

        <div className="form-check">
          <input type="checkbox" name="demo_requested" onChange={handleChange}/> Demo Requested
        </div>
        <div className="form-check">
          <input type="checkbox" name="registration" onChange={handleChange}/> Registration
        </div>
        <div className="form-check">
          <input type="checkbox" name="enquiry" onChange={handleChange}/> Enquiry
        </div>
        <div className="form-check">
          <input type="checkbox" name="price_checked" onChange={handleChange}/> Price Checked
        </div>

        <input
          className="form-control mt-2"
          type="number"
          name="days_since_enquiry"
          placeholder="Days since enquiry"
          onChange={handleChange}
        />

        <select
          className="form-select mt-2"
          name="lead_source"
          onChange={handleChange}
        >
          <option value="event">Event</option>
          <option value="call">Call</option>
          <option value="referral">Referral</option>
        </select>

        <button className="btn btn-primary mt-3" onClick={submitLead}>
          Evaluate Lead
        </button>
      </div>

      {result && (
        <div className="card p-3 mb-4 shadow">
          <h4>Score: {result.score}</h4>
          <span className={`badge bg-${getPriorityColor(result.priority)}`}>
            {result.priority}
          </span>
          <p className="mt-2"><b>Reasons:</b> {result.reasons.join(", ")}</p>
          <p><b>Next Action:</b> {result.next_action}</p>
        </div>
      )}

      <h4>Lead Pipeline</h4>
      <table className="table table-striped">
        <thead>
          <tr>
            <th>Name</th>
            <th>Score</th>
            <th>Priority</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <tr key={lead[0]}>
              <td>{lead[1]}</td>
              <td>{lead[2]}</td>
              <td>{lead[3]}</td>
              <td>{lead[5]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
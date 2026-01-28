import { useEffect, useState } from "react";
import axios from "axios";

export default function ProfilePopup({ onClose }) {
  const username = localStorage.getItem("username");

  const [form, setForm] = useState({
    username: "",
    email: ""
  });

  useEffect(() => {
    axios
      .get(`http://localhost:5000/api/profile/${username}`)
      .then(res => setForm(res.data));
  }, [username]);

  const saveProfile = async () => {
    await axios.put(
      `http://localhost:5000/api/profile/${username}`,
      form
    );

    localStorage.setItem("username", form.username);
    onClose();
    window.location.reload();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>Profile</h2>

        <input
          className="input"
          value={form.username}
          onChange={e =>
            setForm({ ...form, username: e.target.value })
          }
        />

        <input
          className="input"
          value={form.email}
          onChange={e =>
            setForm({ ...form, email: e.target.value })
          }
        />

        <div style={{ textAlign: "right", marginTop: 10 }}>
          <button className="btn-outline" onClick={saveProfile}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

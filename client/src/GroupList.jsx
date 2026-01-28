import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function GroupList({ onSelectGroup }) {
  const [groups, setGroups] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    const res = await axios.get('/api/groups/search?query=' + search);
    setGroups(res.data);
  };

  const handleDelete = async () => {
    await axios.delete(`/api/groups/${selectedGroup._id}`);
    setSelectedGroup(null);
    setShowSettings(false);
    fetchGroups();
  };

  const handleUpdate = async () => {
    const newName = prompt('Enter new group name:', selectedGroup.name);
    if (newName) {
      await axios.put(`/api/groups/${selectedGroup._id}`, { name: newName, members: selectedGroup.members });
      fetchGroups();
    }
    setShowSettings(false);
  };

  return (
    <div className="group-list">
      <input
        type="text"
        placeholder="Search groups..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && fetchGroups()}
      />
      <ul>
        {groups.map(group => (
          <li key={group._id} onClick={() => { setSelectedGroup(group); onSelectGroup(group); }}>
            {group.name}
            {selectedGroup?._id === group._id && (
              <div className="settings-icon" onClick={() => setShowSettings(!showSettings)}>⚙️</div>
            )}
          </li>
        ))}
      </ul>
      {showSettings && selectedGroup && (
        <div className="settings-menu">
          <button onClick={handleUpdate}>Update Group</button>
          <button onClick={handleDelete}>Delete Group</button>
        </div>
      )}
    </div>
  );
}
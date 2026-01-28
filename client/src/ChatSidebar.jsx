import React, { useEffect, useState } from "react";
import axios from "axios";
import "./ChatSidebar.css";

const ChatSidebar = ({ onSelect }) => {
  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const userRes = await axios.get("http://localhost:5000/api/users");
      const groupRes = await axios.get("http://localhost:5000/api/groups");
      setUsers(userRes.data.users);
      setGroups(groupRes.data.groups);
    };
    fetchData();
  }, []);

  return (
    <div className="sidebar">
      <h3>Users</h3>
      <ul>
        {users.map((user) => (
          <li key={user.username} onClick={() => onSelect(user.username)}>
            <div className="icon user-icon" />
            {user.username}
          </li>
        ))}
      </ul>
      <h3>Groups</h3>
      <ul>
        {groups.map((group) => (
          <li key={group.name} onClick={() => onSelect(group.name)}>
            <div className="icon group-icon">{group.emoji}</div>
            {group.name}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ChatSidebar;
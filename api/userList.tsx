// // src/components/UserList.tsx
// import React, { useEffect, useState } from 'react';
// import { getUsers, User } from '../api/userApi';

// export const UserList: React.FC = () => {
//   const [users, setUsers] = useState<User[]>([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     getUsers()
//       .then(setUsers)
//       .catch((err) => console.error(err))
//       .finally(() => setLoading(false));
//   }, []);

//   if (loading) return <div>Loading...</div>;

//   return (
//     <ul>
//       {users.map((u) => (
//         <li key={u.id}>{u.name} ({u.email})</li>
//       ))}
//     </ul>
//   );
// };
// src/components/UserList.tsx
import React, { useEffect, useState } from "react";
import { getUserList, User } from "../api/userApi";

const UserList: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const data = await getUserList();
        setUsers(data);
      } catch (err) {
        setError("Failed to fetch users");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  if (loading) return <p>Loading users...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div>
      <h2>User List</h2>
      <ul>
        {users.map((user) => (
          <li key={user.id}>
            <strong>{user.name}</strong> – {user.email}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default UserList;

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation, useHistory } from 'react-router-dom';

const Users = ({ token }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10 });
  const [filters, setFilters] = useState({ search: '', sort: '', order: '' });

  const location = useLocation();
  const history = useHistory();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setPagination({ page: Number(params.get('page')) || 1, limit: 10 });
    setFilters({
      search: params.get('search') || '',
      sort: params.get('sort') || '',
      order: params.get('order') || '',
    });
  }, [location.search]);

  useEffect(() => {
    setLoading(true);
    axios
      .get('/api/users', {
        headers: { Authorization: `Bearer ${token}` },
        params: { page: pagination.page, search: filters.search, sort: filters.sort, order: filters.order },
      })
      .then(response => {
        setUsers(response.data.users);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [pagination, filters, token]);

  const handleFilterChange = e => {
    setFilters({ ...filters, search: e.target.value });
    updateQueryParams({ search: e.target.value });
  };

  const handleSortChange = e => {
    const [sort, order] = e.target.value.split(',');
    setFilters({ ...filters, sort, order });
    updateQueryParams({ sort, order });
  };

  const handlePageChange = page => {
    setPagination({ ...pagination, page });
    updateQueryParams({ page });
  };

  const updateQueryParams = params => {
    const newParams = new URLSearchParams(location.search);
    Object.entries(params).forEach(([key, value]) => {
      if (value) {
        newParams.set(key, value);
      } else {
        newParams.delete(key);
      }
    });
    history.push({ search: newParams.toString() });
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h1>Users List</h1>
      <input type="text" placeholder="Search..." value={filters.search} onChange={handleFilterChange} />
      <select onChange={handleSortChange} value={`${filters.sort},${filters.order}`}>
        <option value=",">Default</option>
        <option value="name,asc">Name Ascending</option>
        <option value="name,desc">Name Descending</option>
      </select>
      <ul>
        {users.length ? (
          users.map(user => (
            <li key={user.id}>
              {user.name} <button>View Details</button>
            </li>
          ))
        ) : (
          <li>No users found</li>
        )}
      </ul>
      <div>
        <button onClick={() => handlePageChange(pagination.page - 1)} disabled={pagination.page === 1}>
          Previous
        </button>
        <button onClick={() => handlePageChange(pagination.page + 1)}>Next</button>
      </div>
    </div>
  );
};

export default Users;

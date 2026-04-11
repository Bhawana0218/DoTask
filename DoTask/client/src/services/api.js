const API_BASE = 'http://localhost:5000/api/tasks';

export const api = {
  getTasks: async () => {
    const res = await fetch(API_BASE);
    const data = await res.json();
    if (!res.ok) throw new Error('Failed to fetch tasks');
    // return (await res.json()).data;
    return data.data;
  },
  createTask: async (title) => {
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error);
    }
    const data = await res.json();
    return data.data;
    // return (await res.json()).data;
  },
  updateTask: async (id, completed) => {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed })
    });

    const data = await res.json();

    if (!res.ok) {
      const err = await res.json();
      // throw new Error(err.error);
       throw new Error(data.error || "Update failed");
    }
    return data.data;
    // return (await res.json()).data;
  },
  deleteTask: async (id) => {
    const res = await fetch(`${API_BASE}/${id}`, { 
      method: 'DELETE'
     });

     const data = await res.json();
   
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error);
    }
    
     return data.data;
    // return (await res.json()).data;
  }
};
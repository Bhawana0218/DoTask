import { useState, useEffect } from 'react';
import { api } from '../services/api';

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const data = await api.getTasks();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // ADD
  const addTask = async (title) => {
    const newTask = await api.createTask(title);
    setTasks(prev => [newTask, ...prev]);
  };

  // TOGGLE
const toggleTask = async (id, completed) => {
  const updated = await api.updateTask(id, !completed );
  setTasks(prev =>
    prev.map(t => (t.id === id ? updated : t))
  );
};

  // DELETE
  const removeTask = async (id) => {
    await api.deleteTask(id);
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  // UPDATE (title, etc.)
  const updateTask = async (id, updates) => {
    const res = await fetch(`/api/tasks/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });

    const data = await res.json();

    if (!res.ok) 
      throw new Error(data.error || "Update failed");

    setTasks(prev =>
      prev.map(task =>
        task.id === id ? data.data : task
      )
    );
  };

  return {
    tasks,
    loading,
    error,
    addTask,
    toggleTask,
    removeTask,
    updateTask,
    refresh: fetchTasks
  };
}








// import { useState, useEffect } from 'react';
// import { api } from '../services/api';

// export function useTasks() {
//   const [tasks, setTasks] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   const fetchTasks = async () => {
//     try {
//       setLoading(true);
//       const data = await api.getTasks();
//       setTasks(data);
//     } catch (err) {
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchTasks();
//   }, []);

//   // ADD
//   const addTask = async (title) => {
//     const newTask = await api.createTask(title);
//     setTasks(prev => [newTask, ...prev]);
//   };

//   // TOGGLE
//   const toggleTask = async (id, completed) => {
//     const updated = await api.updateTask(id, { completed });

//     setTasks(prev =>
//       prev.map(t => (t.id === id ? updated : t))
//     );
//   };

//   // DELETE
//   const removeTask = async (id) => {
//     await api.deleteTask(id);

//     setTasks(prev => prev.filter(t => t.id !== id));
//   };

//   // UPDATE (TITLE ETC.)
//   const updateTask = async (id, updates) => {
//     const updated = await api.updateTask(id, updates);

//     setTasks(prev =>
//       prev.map(task =>
//         task.id === id ? updated : task
//       )
//     );
//   };

//   return {
//     tasks,
//     loading,
//     error,
//     addTask,
//     toggleTask,
//     removeTask,
//     updateTask,
//     refresh: fetchTasks
//   };
// }
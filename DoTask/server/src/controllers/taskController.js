import { v4 as uuidv4 } from 'uuid';

let tasks = [];

//  Named exports (IMPORTANT)
export const getTasks = (req, res) => {
  res.json({ success: true, data: tasks });
};

export const createTask = (req, res) => {
  const { title } = req.body;

  if (!title || typeof title !== 'string' || title.trim().length < 2) {
    return res.status(400).json({
      success: false,
      error: 'Title must be at least 2 characters.'
    });
  }

  const newTask = {
    id: uuidv4(),
    title: title.trim(),
    completed: false,
    createdAt: new Date().toISOString()
  };

  tasks.push(newTask);

  res.status(201).json({
    success: true,
    data: newTask
  });
};

export const updateTask = (req, res) => {
  const { id } = req.params;
  const { completed, title } = req.body;

  const task = tasks.find(t => t.id === id);

  if (!task) {
    return res.status(404).json({
      success: false,
      error: 'Task not found.'
    });
  }

  // update completed if provided
  if (typeof completed === 'boolean') {
    task.completed = completed;
  }

  // update title if provided
  if (typeof title === 'string' && title.trim().length >= 2) {
    task.title = title.trim();
  }

  res.json({
    success: true,
    data: task
  });
};

export const deleteTask = (req, res) => {
  const { id } = req.params;

  const idx = tasks.findIndex(t => t.id === id);

  if (idx === -1) {
    return res.status(404).json({
      success: false,
      error: 'Task not found.'
    });
  }

  const deleted = tasks.splice(idx, 1)[0];

  res.json({
    success: true,
    data: deleted
  });
};
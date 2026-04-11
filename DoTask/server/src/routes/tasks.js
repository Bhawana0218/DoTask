import express from 'express';
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from '../controllers/taskController.js';

const router = express.Router();


// get Tasks
router.get('/', getTasks);

// Create new task
router.post('/', createTask);

// Update task (FULL SUPPORT FOR FRONTEND)
router.put('/:id', updateTask);

// Optional: keep PATCH too (for flexibility)
router.patch('/:id', updateTask);

// Delete task
router.delete('/:id', deleteTask);

export default router;
/**
 * Kanban Store (Zustand)
 * ========================
 * Manages the drag-and-drop state for the Kanban board.
 * Provides optimistic updates with rollback capability.
 *
 * Flow:
 * 1. setTasks() called on initial data fetch
 * 2. moveTask() called on drag-end (instant UI update)
 * 3. If API call fails, rollback() restores previous state
 * 4. Real-time updates via addOrUpdateTask() from socket events
 */

import { create } from 'zustand';

export const useKanbanStore = create((set, get) => ({
  /** Columns object: { backlog: [], todo: [], inProgress: [], done: [] } */
  columns: {
    backlog: [],
    todo: [],
    inProgress: [],
    done: [],
  },

  /** Previous state snapshot for rollback on API failure */
  _previousColumns: null,

  /**
   * Initialize columns from server data (tasks array).
   * Groups tasks by status and sorts by order within each column.
   */
  setTasks: (tasks) => {
    const columns = { backlog: [], todo: [], inProgress: [], done: [] };

    tasks.forEach((task) => {
      if (columns[task.status]) {
        columns[task.status].push(task);
      }
    });

    // Sort each column by order field
    Object.keys(columns).forEach((key) => {
      columns[key].sort((a, b) => a.order - b.order);
    });

    set({ columns });
  },

  /**
   * Optimistically move a task between columns or reorder within a column.
   * Called immediately on drag-end for instant UI feedback.
   * Saves previous state for rollback if the API call fails.
   *
   * @param {string} taskId - ID of the dragged task
   * @param {string} fromColumn - Source column key
   * @param {string} toColumn - Destination column key
   * @param {number} newIndex - Target position in the destination column
   */
  moveTask: (taskId, fromColumn, toColumn, newIndex) => {
    const currentColumns = get().columns;

    // Save snapshot for rollback
    set({ _previousColumns: JSON.parse(JSON.stringify(currentColumns)) });

    set((state) => {
      const columns = JSON.parse(JSON.stringify(state.columns));
      const sourceItems = columns[fromColumn];
      const taskIndex = sourceItems.findIndex((t) => t._id === taskId);

      if (taskIndex === -1) return state;

      // Remove task from source column
      const [movedTask] = sourceItems.splice(taskIndex, 1);
      movedTask.status = toColumn;

      // Insert into destination column at the target index
      if (fromColumn === toColumn) {
        sourceItems.splice(newIndex, 0, movedTask);
        columns[fromColumn] = sourceItems;
      } else {
        const destItems = columns[toColumn];
        destItems.splice(newIndex, 0, movedTask);
        columns[fromColumn] = sourceItems;
        columns[toColumn] = destItems;
      }

      // Recalculate order values for affected columns
      columns[fromColumn] = columns[fromColumn].map((task, idx) => ({
        ...task,
        order: idx,
      }));
      if (fromColumn !== toColumn) {
        columns[toColumn] = columns[toColumn].map((task, idx) => ({
          ...task,
          order: idx,
        }));
      }

      return { columns };
    });
  },

  /**
   * Rollback to the previous state (used when API call fails).
   */
  rollback: () => {
    const prev = get()._previousColumns;
    if (prev) {
      set({ columns: prev, _previousColumns: null });
    }
  },

  /**
   * Add a new task or update an existing one (from socket events or mutations).
   */
  addOrUpdateTask: (task) => {
    set((state) => {
      const columns = JSON.parse(JSON.stringify(state.columns));

      // Remove from current position if it exists
      Object.keys(columns).forEach((key) => {
        columns[key] = columns[key].filter((t) => t._id !== task._id);
      });

      // Add to the correct column
      if (columns[task.status]) {
        columns[task.status].push(task);
        columns[task.status].sort((a, b) => a.order - b.order);
      }

      return { columns };
    });
  },

  /**
   * Remove a task from the board (after deletion).
   */
  removeTask: (taskId) => {
    set((state) => {
      const columns = JSON.parse(JSON.stringify(state.columns));
      Object.keys(columns).forEach((key) => {
        columns[key] = columns[key].filter((t) => t._id !== taskId);
      });
      return { columns };
    });
  },

  /**
   * Get flattened array of all tasks that changed position.
   * Used to determine which tasks need API updates after a drag.
   */
  getChangedTasks: () => {
    const { columns } = get();
    const changed = [];

    Object.entries(columns).forEach(([status, tasks]) => {
      tasks.forEach((task, index) => {
        if (task.status !== status || task.order !== index) {
          changed.push({ _id: task._id, status, order: index });
        }
      });
    });

    return changed;
  },
}));

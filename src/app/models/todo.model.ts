/**
 * Priority levels for todos
 * These determine the urgency/importance of a task
 */
export enum TodoPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

/**
 * Categories for organizing todos
 * Helps group related tasks together
 */
export enum TodoCategory {
  WORK = 'work',
  PERSONAL = 'personal',
  SHOPPING = 'shopping',
  HEALTH = 'health',
  OTHER = 'other',
}

/**
 * Todo Model - Represents a single todo item
 * This is the core data structure for a todo
 */
export interface Todo {
  id: string; // Unique identifier
  title: string; // Main task description
  description?: string; // Optional detailed description
  completed: boolean; // Completion status
  priority: TodoPriority; // Task priority level
  category: TodoCategory; // Task category
  dueDate?: Date; // Optional due date
  createdAt: Date; // Creation timestamp
  updatedAt: Date; // Last update timestamp
  completedAt?: Date; // Completion timestamp
  tags: string[]; // Custom tags for flexible organization
}

/**
 * TodoStateModel - Represents the todo slice of the NgXS store
 * This is the shape of state managed by TodoState
 *
 * NgXS Flow:
 * 1. This model defines what data the store holds
 * 2. Actions modify this state
 * 3. Selectors read from this state
 * 4. Components subscribe to selectors to get reactive updates
 */
export interface TodoStateModel {
  todos: Todo[]; // Array of all todos
  selectedTodo: Todo | null; // Currently selected todo (for detail view/editing)
  loading: boolean; // Loading state for async operations
  error: string | null; // Error message if any operation fails
  lastUpdated: Date | null; // Timestamp of last state update (useful for sync)
}

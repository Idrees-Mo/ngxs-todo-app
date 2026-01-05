import { TodoCategory, TodoPriority } from './todo.model';

/**
 * TodoFilter - Defines all available filter criteria
 * Used to narrow down the todo list based on various attributes
 */
export interface TodoFilter {
  searchTerm?: string; // Text search across title and description
  category?: TodoCategory | 'all'; // Filter by category
  priority?: TodoPriority | 'all'; // Filter by priority level
  status?: 'all' | 'completed' | 'active' | 'pending'; // Filter by completion status
  dueDate?: 'all' | 'today' | 'week' | 'overdue'; // Filter by due date range
  tags?: string[]; // Filter by tags (todos must have at least one matching tag)
}

/**
 * FilterStateModel - Represents the filter slice of the NgXS store
 * Separate from TodoState to follow Single Responsibility Principle
 *
 * NgXS Pattern:
 * - Keeps filtering logic separate from todo data
 * - Filter state + Todo state = Filtered todos (via composite selector)
 */
export interface FilterStateModel {
  filter: TodoFilter; // Current filter criteria
  sortBy: 'createdAt' | 'dueDate' | 'priority' | 'title'; // Sort field
  sortOrder: 'asc' | 'desc'; // Sort direction
}

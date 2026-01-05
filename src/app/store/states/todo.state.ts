/**
 * TODO STATE - The Heart of NgXS State Management
 *
 * This class manages the 'todos' slice of the application state.
 *
 * NgXS Core Concepts Demonstrated Here:
 * 1. @State decorator - Defines state name and initial values
 * 2. @Selector decorators - Read state (like computed properties)
 * 3. @Action decorators - Handle actions to modify state
 * 4. StateContext - API for reading and modifying state
 * 5. Immutability - State is never mutated directly, always replaced
 * 6. Lifecycle hooks - ngxsOnInit, ngxsAfterBootstrap
 *
 * Flow:
 * Component → dispatch(Action) → @Action handler → setState/patchState → Selectors update → UI updates
 */

import {
  State,
  Action,
  StateContext,
  Selector,
  createSelector,
  NgxsOnInit,
  NgxsAfterBootstrap,
  Store,
} from '@ngxs/store';
import { Injectable, inject } from '@angular/core';
import { patch, updateItem, removeItem, append, insertItem, iif } from '@ngxs/store/operators';
import { TodoService } from '../../services/todo.service';
import { NotificationService } from '../../services/notification.service';
import { tap, catchError, debounceTime } from 'rxjs/operators';
import { of } from 'rxjs';
import * as TodoActions from '../actions/todo.actions';
import { TodoStateModel, Todo, TodoPriority, TodoCategory } from '../../models/todo.model';
import { SaveSnapshot } from './undo-redo.state';

/**
 * @State Decorator
 * - name: 'todos' - This is the key in the store (access via store.selectSnapshot(TodoState))
 * - defaults: Initial state when app loads
 */
@State<TodoStateModel>({
  name: 'todos',
  defaults: {
    todos: [],
    selectedTodo: null,
    loading: false,
    error: null,
    lastUpdated: null,
  },
})
@Injectable()
export class TodoState implements NgxsOnInit, NgxsAfterBootstrap {
  // Dependency Injection - Modern Angular approach
  private todoService = inject(TodoService);
  private notificationService = inject(NotificationService);
  private store = inject(Store);

  /**
   * LIFECYCLE HOOKS
   *
   * NgXS provides lifecycle hooks for state initialization:
   * - ngxsOnInit: Called when state is initialized (before any actions)
   * - ngxsAfterBootstrap: Called after app bootstrap completes
   */

  /**
   * ngxsOnInit - Initialize state on app startup
   * Perfect for loading initial data
   */
  ngxsOnInit(ctx: StateContext<TodoStateModel>) {
    console.log('TodoState initialized');

    // Note: NgxsStoragePlugin automatically restores state from localStorage
    // so we don't need to load todos here
    // Uncomment below if you want to load from an API:
    // ctx.dispatch(new TodoActions.LoadTodos());
  }

  /**
   * ngxsAfterBootstrap - Called after Angular bootstrap
   * Use for operations that need the full app to be ready
   */
  ngxsAfterBootstrap(ctx: StateContext<TodoStateModel>) {
    console.log('App bootstrapped, TodoState ready');

    // Could set up listeners, subscriptions, etc.
    // Example: Subscribe to real-time updates
  }

  /**
   * SELECTORS - Read State
   *
   * Selectors are memoized (cached) - they only recompute when state changes.
   * Components subscribe to selectors to get reactive updates.
   *
   * Usage in component:
   * this.todos$ = this.store.select(TodoState.getAllTodos);
   */

  /**
   * Get all todos from state
   */
  @Selector()
  static getAllTodos(state: TodoStateModel): Todo[] {
    return state.todos;
  }

  /**
   * Get loading state (useful for showing spinners)
   */
  @Selector()
  static getLoading(state: TodoStateModel): boolean {
    return state.loading;
  }

  /**
   * Get error state (useful for showing error messages)
   */
  @Selector()
  static getError(state: TodoStateModel): string | null {
    return state.error;
  }

  /**
   * Get currently selected todo
   */
  @Selector()
  static getSelectedTodo(state: TodoStateModel): Todo | null {
    return state.selectedTodo;
  }

  /**
   * Get last updated timestamp
   */
  @Selector()
  static getLastUpdated(state: TodoStateModel): Date | null {
    return state.lastUpdated;
  }

  /**
   * DYNAMIC SELECTORS - Selectors with Parameters
   *
   * These use createSelector to create selectors that accept parameters.
   * Useful for filtering data based on dynamic criteria.
   *
   * Usage:
   * this.workTodos$ = this.store.select(TodoState.getTodosByCategory('work'));
   */

  static getTodosByCategory(category: string) {
    return createSelector([TodoState], (state: TodoStateModel) => {
      if (category === 'all') return state.todos;
      return state.todos.filter((todo) => todo.category === category);
    });
  }

  static getTodosByPriority(priority: TodoPriority) {
    return createSelector([TodoState], (state: TodoStateModel) => {
      return state.todos.filter((todo) => todo.priority === priority);
    });
  }

  /**
   * ADVANCED COMPUTED SELECTORS
   *
   * These demonstrate memoized computed properties
   */

  /**
   * Get completed todos count
   */
  @Selector()
  static getCompletedCount(state: TodoStateModel): number {
    return state.todos.filter((t) => t.completed).length;
  }

  /**
   * Get pending todos count
   */
  @Selector()
  static getPendingCount(state: TodoStateModel): number {
    return state.todos.filter((t) => !t.completed).length;
  }

  /**
   * Get total todos count
   */
  @Selector()
  static getTotalCount(state: TodoStateModel): number {
    return state.todos.length;
  }

  /**
   * Get completion percentage
   */
  @Selector()
  static getCompletionPercentage(state: TodoStateModel): number {
    if (state.todos.length === 0) return 0;
    const completed = state.todos.filter((t) => t.completed).length;
    return Math.round((completed / state.todos.length) * 100);
  }

  /**
   * Get todos grouped by priority
   */
  @Selector()
  static getTodosByPriorityGroups(state: TodoStateModel) {
    return {
      urgent: state.todos.filter((t) => t.priority === TodoPriority.URGENT),
      high: state.todos.filter((t) => t.priority === TodoPriority.HIGH),
      medium: state.todos.filter((t) => t.priority === TodoPriority.MEDIUM),
      low: state.todos.filter((t) => t.priority === TodoPriority.LOW),
    };
  }

  /**
   * Get todos grouped by category
   */
  @Selector()
  static getTodosByCategoryGroups(state: TodoStateModel) {
    const groups: Record<string, Todo[]> = {};
    state.todos.forEach((todo) => {
      if (!groups[todo.category]) {
        groups[todo.category] = [];
      }
      groups[todo.category].push(todo);
    });
    return groups;
  }

  /**
   * Get overdue todos
   */
  @Selector()
  static getOverdueTodos(state: TodoStateModel): Todo[] {
    const now = new Date();
    return state.todos.filter((t) => {
      return !t.completed && t.dueDate && new Date(t.dueDate) < now;
    });
  }

  /**
   * Get todos due today
   */
  @Selector()
  static getTodosDueToday(state: TodoStateModel): Todo[] {
    const today = new Date().toDateString();
    return state.todos.filter((t) => {
      return !t.completed && t.dueDate && new Date(t.dueDate).toDateString() === today;
    });
  }

  /**
   * Get recent todos (created in last 7 days)
   */
  @Selector()
  static getRecentTodos(state: TodoStateModel): Todo[] {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return state.todos.filter((t) => new Date(t.createdAt) >= sevenDaysAgo);
  }

  /**
   * Get todo statistics
   */
  @Selector()
  static getTodoStats(state: TodoStateModel) {
    const total = state.todos.length;
    const completed = state.todos.filter((t) => t.completed).length;
    const pending = total - completed;
    const overdue = state.todos.filter(
      (t) => !t.completed && t.dueDate && new Date(t.dueDate) < new Date()
    ).length;

    return {
      total,
      completed,
      pending,
      overdue,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      categories: Object.keys(TodoCategory).length,
      priorities: {
        urgent: state.todos.filter((t) => t.priority === TodoPriority.URGENT).length,
        high: state.todos.filter((t) => t.priority === TodoPriority.HIGH).length,
        medium: state.todos.filter((t) => t.priority === TodoPriority.MEDIUM).length,
        low: state.todos.filter((t) => t.priority === TodoPriority.LOW).length,
      },
    };
  }

  /**
   * Find todo by ID - Dynamic selector factory
   */
  static getTodoById(id: string) {
    return createSelector([TodoState], (state: TodoStateModel): Todo | undefined => {
      return state.todos.find((t) => t.id === id);
    });
  }

  /**
   * Search todos - Dynamic selector with search term
   */
  static searchTodos(searchTerm: string) {
    return createSelector([TodoState], (state: TodoStateModel): Todo[] => {
      if (!searchTerm) return state.todos;
      const term = searchTerm.toLowerCase();
      return state.todos.filter(
        (t) =>
          t.title.toLowerCase().includes(term) ||
          t.description?.toLowerCase().includes(term) ||
          t.tags.some((tag) => tag.toLowerCase().includes(term))
      );
    });
  }

  /**
   * ACTION HANDLERS
   *
   * Methods decorated with @Action respond to dispatched actions.
   * They receive:
   * 1. StateContext - API for reading/modifying state
   * 2. Action - The dispatched action with its payload
   *
   * State Modification Methods:
   * - ctx.setState() - Replace entire state
   * - ctx.patchState() - Update specific properties (shallow merge)
   * - ctx.getState() - Read current state
   * - patch(), updateItem(), removeItem(), append() - Immutable operators
   */

  /**
   * AddTodo Handler
   *
   * Flow:
   * 1. Create new todo object with defaults
   * 2. Update state using 'patch' operator (immutable)
   * 3. Make async API call
   * 4. Handle errors if API call fails
   *
   * State Operators:
   * - patch() - Immutably update specific properties
   * - append([newTodo]) - Immutably add to array
   */
  @Action(TodoActions.AddTodo)
  addTodo(ctx: StateContext<TodoStateModel>, action: TodoActions.AddTodo) {
    const state = ctx.getState();

    // Create new todo with provided data + defaults
    const newTodo: Todo = {
      id: this.generateId(),
      title: action.payload.title,
      description: action.payload.description,
      completed: false,
      priority: action.payload.priority || TodoPriority.MEDIUM,
      category: action.payload.category || TodoCategory.OTHER,
      dueDate: action.payload.dueDate,
      createdAt: new Date(),
      updatedAt: new Date(),
      tags: action.payload.tags || [],
    };

    // Immutably update state - never mutate state directly!
    ctx.setState(
      patch({
        todos: append([newTodo]), // Add to array immutably
        lastUpdated: new Date(),
      })
    );

    // Simulate API call - in real app this would be HTTP request
    // Return observable so NgXS can handle lifecycle
    return this.todoService.createTodo(newTodo).pipe(
      catchError((error) => {
        // On error, dispatch error action
        ctx.dispatch(new TodoActions.LoadTodosError(error.message));
        return of();
      })
    );
  }

  /**
   * UpdateTodo Handler
   *
   * Demonstrates:
   * - Finding existing item
   * - Merging changes
   * - updateItem() operator for immutable array updates
   * - Updating related state (selectedTodo)
   */
  @Action(TodoActions.UpdateTodo)
  updateTodo(ctx: StateContext<TodoStateModel>, action: TodoActions.UpdateTodo) {
    const state = ctx.getState();
    const existingTodo = state.todos.find((t) => t.id === action.payload.id);

    if (!existingTodo) {
      return ctx.dispatch(new TodoActions.LoadTodosError('Todo not found'));
    }

    // Merge existing todo with changes
    const updatedTodo = {
      ...existingTodo,
      ...action.payload.changes,
      updatedAt: new Date(),
    };

    // Update state immutably
    ctx.setState(
      patch({
        // updateItem() - Immutably update item in array
        todos: updateItem<Todo>((todo) => todo?.id === action.payload.id, updatedTodo),
        // Also update selectedTodo if it's the one being updated
        selectedTodo:
          state.selectedTodo?.id === action.payload.id ? updatedTodo : state.selectedTodo,
        lastUpdated: new Date(),
      })
    );

    return this.todoService.updateTodo(updatedTodo).pipe(
      catchError((error) => {
        ctx.dispatch(new TodoActions.LoadTodosError(error.message));
        return of();
      })
    );
  }

  /**
   * ToggleTodo Handler
   *
   * Demonstrates action composition - dispatches another action (UpdateTodo)
   * This is a convenience method that simplifies the API for components
   */
  @Action(TodoActions.ToggleTodo)
  toggleTodo(ctx: StateContext<TodoStateModel>, action: TodoActions.ToggleTodo) {
    const state = ctx.getState();
    const todo = state.todos.find((t) => t.id === action.payload);

    if (todo) {
      // Dispatch another action instead of duplicating logic
      return ctx.dispatch(
        new TodoActions.UpdateTodo({
          id: action.payload,
          changes: { completed: !todo.completed },
        })
      );
    }

    return undefined;
  }

  /**
   * RemoveTodo Handler
   *
   * Demonstrates:
   * - removeItem() operator for immutable array deletion
   * - Cleaning up related state (selectedTodo)
   */
  @Action(TodoActions.RemoveTodo)
  removeTodo(ctx: StateContext<TodoStateModel>, action: TodoActions.RemoveTodo) {
    ctx.setState(
      patch({
        // removeItem() - Immutably remove from array
        todos: removeItem<Todo>((todo) => todo?.id === action.payload),
        // Clear selectedTodo if it's the one being deleted
        selectedTodo:
          ctx.getState().selectedTodo?.id === action.payload ? null : ctx.getState().selectedTodo,
        lastUpdated: new Date(),
      })
    );

    return this.todoService.deleteTodo(action.payload).pipe(
      catchError((error) => {
        ctx.dispatch(new TodoActions.LoadTodosError(error.message));
        return of();
      })
    );
  }

  /**
   * RemoveCompletedTodos Handler
   *
   * Demonstrates bulk operations and filtering
   */
  @Action(TodoActions.RemoveCompletedTodos)
  removeCompletedTodos(ctx: StateContext<TodoStateModel>) {
    const state = ctx.getState();
    const completedIds = state.todos.filter((t) => t.completed).map((t) => t.id);

    ctx.setState(
      patch({
        todos: state.todos.filter((t) => !t.completed),
        lastUpdated: new Date(),
      })
    );

    // Batch delete API calls
    return this.todoService.deleteMultipleTodos(completedIds).pipe(
      catchError((error) => {
        ctx.dispatch(new TodoActions.LoadTodosError(error.message));
        return of();
      })
    );
  }

  /**
   * SelectTodo Handler
   *
   * Manages UI state - which todo is currently selected
   */
  @Action(TodoActions.SelectTodo)
  selectTodo(ctx: StateContext<TodoStateModel>, action: TodoActions.SelectTodo) {
    const state = ctx.getState();
    const selectedTodo = state.todos.find((t) => t.id === action.payload) || null;

    // patchState() - Simpler API for shallow updates
    ctx.patchState({
      selectedTodo,
    });
  }

  /**
   * ClearSelectedTodo Handler
   */
  @Action(TodoActions.ClearSelectedTodo)
  clearSelectedTodo(ctx: StateContext<TodoStateModel>) {
    ctx.patchState({
      selectedTodo: null,
    });
  }

  /**
   * ASYNC ACTION TRIO PATTERN
   *
   * LoadTodos - Initiates loading
   * LoadTodosSuccess - Handles success
   * LoadTodosError - Handles failure
   *
   * This pattern gives components fine-grained control over loading states
   */

  /**
   * LoadTodos Handler - Initiates data fetching
   */
  @Action(TodoActions.LoadTodos)
  loadTodos(ctx: StateContext<TodoStateModel>) {
    // Set loading state
    ctx.patchState({ loading: true, error: null });

    // Make API call
    return this.todoService.getTodos().pipe(
      tap((todos) => {
        // On success, dispatch success action
        ctx.dispatch(new TodoActions.LoadTodosSuccess(todos));
      }),
      catchError((error) => {
        // On error, dispatch error action
        ctx.dispatch(new TodoActions.LoadTodosError(error.message));
        return of();
      })
    );
  }

  /**
   * LoadTodosSuccess Handler - Updates state with loaded data
   */
  @Action(TodoActions.LoadTodosSuccess)
  loadTodosSuccess(ctx: StateContext<TodoStateModel>, action: TodoActions.LoadTodosSuccess) {
    ctx.patchState({
      todos: action.payload,
      loading: false,
      error: null,
      lastUpdated: new Date(),
    });
  }

  /**
   * LoadTodosError Handler - Updates state with error
   */
  @Action(TodoActions.LoadTodosError)
  loadTodosError(ctx: StateContext<TodoStateModel>, action: TodoActions.LoadTodosError) {
    ctx.patchState({
      loading: false,
      error: action.payload,
    });
  }

  /**
   * ReorderTodos Handler - For drag-and-drop functionality
   */
  @Action(TodoActions.ReorderTodos)
  reorderTodos(ctx: StateContext<TodoStateModel>, action: TodoActions.ReorderTodos) {
    const state = ctx.getState();
    // Clone array to avoid mutation
    const todos = [...state.todos];

    // Reorder: remove from old position, insert at new position
    const [movedTodo] = todos.splice(action.payload.fromIndex, 1);
    todos.splice(action.payload.toIndex, 0, movedTodo);

    ctx.patchState({
      todos,
      lastUpdated: new Date(),
    });
  }

  /**
   * ADVANCED ACTION HANDLERS
   */

  /**
   * ResetTodoState Handler - Reset to initial state
   * Demonstrates state reset pattern
   */
  @Action(TodoActions.ResetTodoState)
  resetState(ctx: StateContext<TodoStateModel>) {
    ctx.setState({
      todos: [],
      selectedTodo: null,
      loading: false,
      error: null,
      lastUpdated: null,
    });

    this.notificationService.info('Todo state has been reset');
  }

  /**
   * BatchUpdateTodos Handler - Update multiple todos
   * Demonstrates batch operations
   */
  @Action(TodoActions.BatchUpdateTodos)
  batchUpdate(ctx: StateContext<TodoStateModel>, action: TodoActions.BatchUpdateTodos) {
    const state = ctx.getState();
    let todos = [...state.todos];

    // Apply all updates
    action.payload.forEach((update) => {
      const index = todos.findIndex((t) => t.id === update.id);
      if (index !== -1) {
        todos[index] = {
          ...todos[index],
          ...update.changes,
          updatedAt: new Date(),
        };
      }
    });

    ctx.patchState({
      todos,
      lastUpdated: new Date(),
    });

    this.notificationService.success(`Updated ${action.payload.length} todos`);
  }

  /**
   * DuplicateTodo Handler - Clone a todo
   */
  @Action(TodoActions.DuplicateTodo)
  duplicateTodo(ctx: StateContext<TodoStateModel>, action: TodoActions.DuplicateTodo) {
    const state = ctx.getState();
    const original = state.todos.find((t) => t.id === action.payload);

    if (!original) {
      return ctx.dispatch(new TodoActions.LoadTodosError('Todo not found'));
    }

    // Create duplicate with new ID
    const duplicate: Todo = {
      ...original,
      id: this.generateId(),
      title: `${original.title} (Copy)`,
      completed: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    ctx.setState(
      patch({
        todos: append([duplicate]),
        lastUpdated: new Date(),
      })
    );

    this.notificationService.success('Todo duplicated');

    return this.todoService.createTodo(duplicate).pipe(
      catchError((error) => {
        ctx.dispatch(new TodoActions.LoadTodosError(error.message));
        return of();
      })
    );
  }

  /**
   * SetTodoPriority Handler - Quick priority update
   * Demonstrates action with metadata
   */
  @Action(TodoActions.SetTodoPriority)
  setPriority(ctx: StateContext<TodoStateModel>, action: TodoActions.SetTodoPriority) {
    const state = ctx.getState();
    const todo = state.todos.find((t) => t.id === action.payload.id);

    if (!todo) return;

    // Save snapshot for undo (using metadata property)
    if (TodoActions.SetTodoPriority.metadata.undoable) {
      this.store.dispatch(
        new SaveSnapshot({
          stateName: 'todos',
          snapshot: state,
        })
      );
    }

    return ctx.dispatch(
      new TodoActions.UpdateTodo({
        id: action.payload.id,
        changes: { priority: action.payload.priority },
      })
    );
  }

  /**
   * SearchTodos Handler - Debounced search
   * Demonstrates cancellable actions with debouncing
   *
   * Note: Use { cancelUncompleted: true } in @Action options for auto-cancellation
   */
  @Action(TodoActions.SearchTodos, { cancelUncompleted: true })
  searchTodos(ctx: StateContext<TodoStateModel>, action: TodoActions.SearchTodos) {
    ctx.patchState({ loading: true });

    // Simulate async search with debouncing
    return of(action.payload).pipe(
      debounceTime(300), // Wait 300ms after last keystroke
      tap((searchTerm) => {
        // In real app, this would be an API call
        console.log('Searching for:', searchTerm);
        ctx.patchState({ loading: false });
      })
    );
  }

  /**
   * GetTodoStats Handler - Compute and return stats
   * Demonstrates action that doesn't modify state but returns data
   */
  @Action(TodoActions.GetTodoStats)
  getStats(ctx: StateContext<TodoStateModel>) {
    const stats = TodoState.getTodoStats(ctx.getState());
    this.notificationService.info(
      `Stats: ${stats.completed}/${stats.total} completed (${stats.completionRate}%)`
    );
    return stats;
  }

  /**
   * OptimisticUpdateTodo Handler - Optimistic UI pattern
   *
   * Flow:
   * 1. Update UI immediately (optimistic)
   * 2. Make API call
   * 3. If API fails, rollback to previous state
   */
  @Action(TodoActions.OptimisticUpdateTodo)
  optimisticUpdate(ctx: StateContext<TodoStateModel>, action: TodoActions.OptimisticUpdateTodo) {
    const state = ctx.getState();
    const existingTodo = state.todos.find((t) => t.id === action.payload.id);

    if (!existingTodo) {
      return ctx.dispatch(new TodoActions.LoadTodosError('Todo not found'));
    }

    // 1. Update UI immediately (optimistic)
    const updatedTodo = {
      ...existingTodo,
      ...action.payload.changes,
      updatedAt: new Date(),
    };

    ctx.setState(
      patch({
        todos: updateItem<Todo>((todo) => todo?.id === action.payload.id, updatedTodo),
        lastUpdated: new Date(),
      })
    );

    // 2. Make API call
    return this.todoService.updateTodo(updatedTodo).pipe(
      tap(() => {
        // 3a. Success - dispatch success action
        ctx.dispatch(new TodoActions.OptimisticUpdateSuccess(updatedTodo));
        this.notificationService.success('Todo updated');
      }),
      catchError((error) => {
        // 3b. Error - rollback to previous state
        ctx.setState(
          patch({
            todos: updateItem<Todo>((todo) => todo?.id === action.payload.id, existingTodo),
          })
        );

        ctx.dispatch(
          new TodoActions.OptimisticUpdateError({
            id: action.payload.id,
            error: error.message,
            previousState: existingTodo,
          })
        );

        this.notificationService.error('Update failed, changes reverted');
        return of();
      })
    );
  }

  @Action(TodoActions.OptimisticUpdateSuccess)
  optimisticUpdateSuccess(
    ctx: StateContext<TodoStateModel>,
    action: TodoActions.OptimisticUpdateSuccess
  ) {
    // Could add additional logic here (analytics, logging, etc.)
    console.log('Optimistic update confirmed:', action.payload);
  }

  @Action(TodoActions.OptimisticUpdateError)
  optimisticUpdateError(
    ctx: StateContext<TodoStateModel>,
    action: TodoActions.OptimisticUpdateError
  ) {
    // Handle rollback completion
    console.error('Optimistic update failed:', action.payload.error);
    ctx.patchState({
      error: action.payload.error,
    });
  }

  /**
   * Helper method to generate unique IDs
   * In real app, this would typically come from the backend
   */
  private generateId(): string {
    return `todo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

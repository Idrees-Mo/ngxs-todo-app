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
 *
 * Flow:
 * Component → dispatch(Action) → @Action handler → setState/patchState → Selectors update → UI updates
 */

import { State, Action, StateContext, Selector, createSelector } from '@ngxs/store';
import { Injectable, inject } from '@angular/core';
import { patch, updateItem, removeItem, append } from '@ngxs/store/operators';
import { TodoService } from '../../services/todo.service';
import { tap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import * as TodoActions from '../actions/todo.actions';
import { TodoStateModel, Todo, TodoPriority, TodoCategory } from '../../models/todo.model';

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
export class TodoState {
  // Dependency Injection - Modern Angular approach
  private todoService = inject(TodoService);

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
   * Helper method to generate unique IDs
   * In real app, this would typically come from the backend
   */
  private generateId(): string {
    return `todo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

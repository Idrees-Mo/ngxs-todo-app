/**
 * TODO SERVICE - The Data Layer
 *
 * In NgXS architecture:
 * - Services handle data access (API calls, localStorage, etc.)
 * - States call services and manage the resulting data
 * - Components should NOT call services directly
 *
 * Flow:
 * Component → dispatch(Action) → State @Action handler → Service → API/Storage
 *
 * This service simulates an API.
 * Note: Persistence is handled by NgxsStoragePlugin, not this service.
 */

import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { Todo } from '../models/todo.model';

@Injectable({
  providedIn: 'root',
})
export class TodoService {
  /**
   * Get all todos - Simulates API call
   * Returns empty array since NgxsStoragePlugin handles persistence
   */
  getTodos(): Observable<Todo[]> {
    // Return empty array - state will be loaded from NgxsStoragePlugin
    return of([]).pipe(delay(100));
  }

  /**
   * Create a new todo - Simulates API call
   */
  createTodo(todo: Todo): Observable<Todo> {
    // Just simulate API success - NgxsStoragePlugin persists automatically
    return of(todo).pipe(delay(100));
  }

  /**
   * Update an existing todo - Simulates API call
   */
  updateTodo(todo: Todo): Observable<Todo> {
    // Just simulate API success
    return of(todo).pipe(delay(100));
  }

  /**
   * Delete a single todo - Simulates API call
   */
  deleteTodo(id: string): Observable<void> {
    // Just simulate API success
    return of(void 0).pipe(delay(100));
  }

  /**
   * Bulk delete multiple todos - Simulates API call
   */
  deleteMultipleTodos(ids: string[]): Observable<void> {
    // Just simulate API success
    return of(void 0).pipe(delay(200));
  }
}

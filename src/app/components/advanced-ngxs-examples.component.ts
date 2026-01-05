/**
 * ADVANCED NGXS USAGE EXAMPLES
 *
 * This component demonstrates all NgXS features covered in this project.
 * Use this as a reference for implementing NgXS in your components.
 */

import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store, Select, Actions, ofActionSuccessful, ofActionDispatched } from '@ngxs/store';
import { Observable, Subject } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';

import { TodoState } from '../store/states/todo.state';
import { FilterState } from '../store/states/filter.state';
import { UndoRedoState, Undo, Redo } from '../store/states/undo-redo.state';
import { Todo, TodoPriority, TodoCategory } from '../models/todo.model';
import * as TodoActions from '../store/actions/todo.actions';
import * as FilterActions from '../store/actions/filter.actions';

@Component({
  selector: 'app-advanced-ngxs-examples',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="ngxs-examples">
      <h2>Advanced NgXS Features Demo</h2>

      <!-- Selectors -->
      <section>
        <h3>1. Selectors (Reactive State Access)</h3>
        <p>Total Todos: {{ totalCount$ | async }}</p>
        <p>Completed: {{ completedCount$ | async }}</p>
        <p>Pending: {{ pendingCount$ | async }}</p>
        <p>Completion Rate: {{ completionPercentage$ | async }}%</p>
        <p>Loading: {{ loading$ | async }}</p>
      </section>

      <!-- Advanced Selectors -->
      <section>
        <h3>2. Advanced Computed Selectors</h3>
        <div>
          <h4>Overdue Todos: {{ overdueTodos$ | async | json }}</h4>
          <h4>Due Today: {{ todosDueToday$ | async | json }}</h4>
          <h4>Statistics:</h4>
          <pre>{{ stats$ | async | json }}</pre>
        </div>
      </section>

      <!-- Action Dispatch -->
      <section>
        <h3>3. Dispatching Actions</h3>
        <button (click)="addTodo()">Add Todo</button>
        <button (click)="batchUpdate()">Batch Update</button>
        <button (click)="optimisticUpdate()">Optimistic Update</button>
        <button (click)="resetState()">Reset State</button>
      </section>

      <!-- Undo/Redo -->
      <section>
        <h3>4. Undo/Redo (Time Travel)</h3>
        <button (click)="undo()" [disabled]="!(canUndo$ | async)">Undo</button>
        <button (click)="redo()" [disabled]="!(canRedo$ | async)">Redo</button>
        <p>History Size: {{ historySize$ | async }}</p>
      </section>

      <!-- Snapshot -->
      <section>
        <h3>5. Snapshot (Non-Observable)</h3>
        <button (click)="getSnapshot()">Get Current Snapshot</button>
        <p>{{ snapshotInfo }}</p>
      </section>

      <!-- Action Stream -->
      <section>
        <h3>6. Action Streams (Action Observables)</h3>
        <p>Last Action: {{ lastAction }}</p>
        <p>Success Actions Count: {{ successActionsCount }}</p>
      </section>

      <!-- Search (Cancellable) -->
      <section>
        <h3>7. Cancellable Actions (Search)</h3>
        <input
          type="text"
          [value]="searchTerm()"
          (input)="onSearchChange($event)"
          placeholder="Search todos..."
        />
      </section>

      <!-- Dynamic Selectors -->
      <section>
        <h3>8. Dynamic Selectors with Parameters</h3>
        <select (change)="onCategoryChange($event)">
          <option value="all">All Categories</option>
          <option value="work">Work</option>
          <option value="personal">Personal</option>
        </select>
        <div>
          <h4>Filtered Todos:</h4>
          <ul>
            @for (todo of categoryTodos$ | async; track todo.id) {
            <li>{{ todo.title }}</li>
            }
          </ul>
        </div>
      </section>
    </div>
  `,
  styles: [
    `
      .ngxs-examples {
        padding: 20px;
        font-family: Arial, sans-serif;
      }
      section {
        margin: 20px 0;
        padding: 15px;
        border: 1px solid #ddd;
        border-radius: 5px;
      }
      button {
        margin: 5px;
        padding: 8px 15px;
        cursor: pointer;
      }
      button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      pre {
        background: #f5f5f5;
        padding: 10px;
        border-radius: 3px;
        overflow-x: auto;
      }
    `,
  ],
})
export class AdvancedNgxsExamplesComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private actions$ = inject(Actions);
  private destroy$ = new Subject<void>();

  // ============================================
  // 1. @Select Decorator (Alternative to store.select)
  // ============================================
  @Select(TodoState.getTotalCount) totalCount$!: Observable<number>;
  @Select(TodoState.getCompletedCount) completedCount$!: Observable<number>;
  @Select(TodoState.getPendingCount) pendingCount$!: Observable<number>;
  @Select(TodoState.getCompletionPercentage) completionPercentage$!: Observable<number>;
  @Select(TodoState.getLoading) loading$!: Observable<boolean>;

  // ============================================
  // 2. Store.select (Programmatic Selection)
  // ============================================
  todos$ = this.store.select(TodoState.getAllTodos);
  filteredTodos$ = this.store.select(FilterState.getFilteredTodos);
  overdueTodos$ = this.store.select(TodoState.getOverdueTodos);
  todosDueToday$ = this.store.select(TodoState.getTodosDueToday);
  stats$ = this.store.select(TodoState.getTodoStats);

  // ============================================
  // 3. Undo/Redo Observables
  // ============================================
  canUndo$ = this.store.select(UndoRedoState.canUndo);
  canRedo$ = this.store.select(UndoRedoState.canRedo);
  historySize$ = this.store.select(UndoRedoState.getHistorySize);

  // ============================================
  // 4. Dynamic Selectors (with parameters)
  // ============================================
  categoryTodos$: Observable<Todo[]> = this.store.select(TodoState.getTodosByCategory('all'));
  searchTerm = signal('');

  // ============================================
  // 5. Component State (non-observable)
  // ============================================
  snapshotInfo = '';
  lastAction = '';
  successActionsCount = 0;

  ngOnInit() {
    // ============================================
    // ACTION STREAMS - Listen to Action Lifecycle
    // ============================================

    // Listen to ALL dispatched actions
    this.actions$.pipe(takeUntil(this.destroy$)).subscribe((action) => {
      this.lastAction = action.constructor.name;
      console.log('Action dispatched:', action);
    });

    // Listen only to successful AddTodo actions
    this.actions$
      .pipe(ofActionSuccessful(TodoActions.AddTodo), takeUntil(this.destroy$))
      .subscribe(() => {
        this.successActionsCount++;
        console.log('Todo added successfully!');
      });

    // Listen to multiple action types
    this.actions$
      .pipe(
        ofActionSuccessful(TodoActions.UpdateTodo, TodoActions.RemoveTodo, TodoActions.ToggleTodo),
        takeUntil(this.destroy$)
      )
      .subscribe((action) => {
        console.log('CRUD action completed:', action);
      });

    // Listen when actions are dispatched (before handling)
    this.actions$
      .pipe(ofActionDispatched(TodoActions.LoadTodos), takeUntil(this.destroy$))
      .subscribe(() => {
        console.log('Loading todos...');
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ============================================
  // ACTION DISPATCHING EXAMPLES
  // ============================================

  /**
   * Simple action dispatch
   */
  addTodo() {
    this.store.dispatch(
      new TodoActions.AddTodo({
        title: `New Todo ${Date.now()}`,
        description: 'Created from advanced examples',
        priority: TodoPriority.MEDIUM,
        category: TodoCategory.WORK,
      })
    );
  }

  /**
   * Batch operations
   */
  batchUpdate() {
    const todos = this.store.selectSnapshot(TodoState.getAllTodos) as Todo[];
    const updates = todos.slice(0, 3).map((todo: Todo) => ({
      id: todo.id,
      changes: { priority: TodoPriority.HIGH },
    }));

    this.store.dispatch(new TodoActions.BatchUpdateTodos(updates));
  }

  /**
   * Optimistic update example
   */
  optimisticUpdate() {
    const todos = this.store.selectSnapshot(TodoState.getAllTodos) as Todo[];
    if (todos.length > 0) {
      this.store.dispatch(
        new TodoActions.OptimisticUpdateTodo({
          id: todos[0].id,
          changes: { completed: !todos[0].completed },
        })
      );
    }
  }

  /**
   * Reset state
   */
  resetState() {
    if (confirm('Are you sure you want to reset all todos?')) {
      this.store.dispatch(new TodoActions.ResetTodoState());
    }
  }

  // ============================================
  // UNDO/REDO
  // ============================================

  undo() {
    this.store.dispatch(new Undo());
  }

  redo() {
    this.store.dispatch(new Redo());
  }

  // ============================================
  // SNAPSHOT (Non-Observable Access)
  // ============================================

  /**
   * Get current state snapshot (synchronous)
   * Use when you need the current value without subscribing
   */
  getSnapshot() {
    // Get single value
    const todos = this.store.selectSnapshot(TodoState.getAllTodos) as Todo[];
    const count = this.store.selectSnapshot(TodoState.getTotalCount);
    const stats = this.store.selectSnapshot(TodoState.getTodoStats) as any;

    this.snapshotInfo = `
      Total: ${count}, 
      Completed: ${stats.completed}, 
      Completion Rate: ${stats.completionRate}%
    `;

    // You can also get the entire state
    const fullState = this.store.snapshot();
    console.log('Full state snapshot:', fullState);
  }

  // ============================================
  // CANCELLABLE ACTIONS (Search with debouncing)
  // ============================================

  onSearchChange(event: Event) {
    const term = (event.target as HTMLInputElement).value;
    this.searchTerm.set(term);

    // Dispatch search action - will auto-cancel previous if still running
    this.store.dispatch(new TodoActions.SearchTodos(term));
  }

  // ============================================
  // DYNAMIC SELECTORS
  // ============================================

  onCategoryChange(event: Event) {
    const category = (event.target as HTMLSelectElement).value;
    this.categoryTodos$ = this.store.select(TodoState.getTodosByCategory(category));
  }

  // ============================================
  // DISPATCH MULTIPLE ACTIONS
  // ============================================

  /**
   * Dispatch multiple actions at once
   */
  dispatchMultiple() {
    this.store.dispatch([
      new TodoActions.LoadTodos(),
      new FilterActions.ClearFilter(),
      new TodoActions.ClearSelectedTodo(),
    ]);
  }

  /**
   * Dispatch with observable (wait for completion)
   */
  async dispatchAndWait() {
    try {
      await this.store.dispatch(new TodoActions.LoadTodos()).toPromise();
      console.log('Todos loaded successfully');
    } catch (error) {
      console.error('Failed to load todos:', error);
    }
  }

  // ============================================
  // CONDITIONAL DISPATCH
  // ============================================

  /**
   * Dispatch based on current state
   */
  conditionalDispatch() {
    const loading = this.store.selectSnapshot(TodoState.getLoading);

    if (!loading) {
      this.store.dispatch(new TodoActions.LoadTodos());
    } else {
      console.log('Already loading, skipping...');
    }
  }

  // ============================================
  // COMPOSED SELECTORS
  // ============================================

  /**
   * Combine multiple selectors
   */
  getDashboardData() {
    const todos = this.store.selectSnapshot(TodoState.getAllTodos) as Todo[];
    const filter = this.store.selectSnapshot(FilterState.getFilter);
    const stats = this.store.selectSnapshot(TodoState.getTodoStats);

    return {
      todos,
      filter,
      stats,
      filteredCount: (this.store.selectSnapshot(FilterState.getFilteredTodos) as Todo[]).length,
    };
  }
}

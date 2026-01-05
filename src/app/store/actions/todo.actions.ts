import { TodoFilter } from '../../models/filter.model';
import { Todo, TodoCategory, TodoPriority } from '../../models/todo.model';

/**
 * NgXS ACTIONS - Command Pattern
 *
 * Actions are commands that describe what should happen.
 * They are:
 * 1. Dispatched by components: store.dispatch(new AddTodo(...))
 * 2. Handled by State classes: @Action(AddTodo) method
 * 3. Can be async (trigger API calls, then dispatch success/error actions)
 *
 * Naming Convention: [Feature] Action
 * Example: '[Todo] Add' - describes which feature and what action
 */

/**
 * AddTodo - Action to create a new todo
 *
 * Flow:
 * Component → dispatch(new AddTodo(...)) → TodoState.addTodo() → Update Store → Update UI
 */
export class AddTodo {
  static readonly type = '[Todo] Add';
  constructor(
    public payload: {
      // Payload contains the data needed for this action
      title: string;
      description?: string;
      priority?: TodoPriority;
      category?: TodoCategory;
      dueDate?: Date;
      tags?: string[];
    }
  ) {}
}

/**
 * UpdateTodo - Action to update an existing todo
 * Uses Partial<Todo> to allow updating any subset of properties
 */
export class UpdateTodo {
  static readonly type = '[Todo] Update';
  constructor(
    public payload: {
      id: string; // Which todo to update
      changes: Partial<Todo>; // What properties to change
    }
  ) {}
}

/**
 * ToggleTodo - Action to toggle completion status
 * Convenience action - could also use UpdateTodo, but this is more semantic
 */
export class ToggleTodo {
  static readonly type = '[Todo] Toggle';
  constructor(public payload: string) {} // todo id
}

/**
 * RemoveTodo - Action to delete a single todo
 */
export class RemoveTodo {
  static readonly type = '[Todo] Remove';
  constructor(public payload: string) {} // todo id
}

/**
 * RemoveCompletedTodos - Action to bulk delete all completed todos
 * No payload needed - operates on current state
 */
export class RemoveCompletedTodos {
  static readonly type = '[Todo] Remove Completed';
}

/**
 * SelectTodo - Action to select a todo (for detail view or editing)
 * Demonstrates UI state management in NgXS
 */
export class SelectTodo {
  static readonly type = '[Todo] Select';
  constructor(public payload: string) {} // todo id
}

/**
 * ClearSelectedTodo - Action to deselect the current todo
 */
export class ClearSelectedTodo {
  static readonly type = '[Todo] Clear Selected';
}

/**
 * ASYNC ACTION PATTERN (Trio Pattern)
 *
 * For async operations (API calls), use three related actions:
 * 1. Load - Initiates the operation (sets loading=true)
 * 2. LoadSuccess - Handles success (sets data, loading=false)
 * 3. LoadError - Handles failure (sets error, loading=false)
 *
 * This pattern gives you fine-grained control over loading states
 */

/**
 * LoadTodos - Initiates loading todos from the service/API
 */
export class LoadTodos {
  static readonly type = '[Todo] Load';
}

/**
 * LoadTodosSuccess - Dispatched after successfully loading todos
 */
export class LoadTodosSuccess {
  static readonly type = '[Todo] Load Success';
  constructor(public payload: Todo[]) {} // The loaded todos
}

/**
 * LoadTodosError - Dispatched if loading fails
 */
export class LoadTodosError {
  static readonly type = '[Todo] Load Error';
  constructor(public payload: string) {} // Error message
}

/**
 * SetLoading - Manually control loading state
 */
export class SetLoading {
  static readonly type = '[Todo] Set Loading';
  constructor(public payload: boolean) {}
}

/**
 * ReorderTodos - Action for drag-and-drop reordering
 */
export class ReorderTodos {
  static readonly type = '[Todo] Reorder';
  constructor(public payload: { fromIndex: number; toIndex: number }) {}
}

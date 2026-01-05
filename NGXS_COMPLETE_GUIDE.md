# NgXS Complete Feature Guide 🚀

This comprehensive guide covers **ALL** major NgXS features demonstrated in this Todo application.

## 📋 Table of Contents

1. [Core Concepts](#core-concepts)
2. [State Management](#state-management)
3. [Actions](#actions)
4. [Selectors](#selectors)
5. [Lifecycle Hooks](#lifecycle-hooks)
6. [Plugins](#plugins)
7. [Advanced Patterns](#advanced-patterns)
8. [Action Streams](#action-streams)
9. [Best Practices](#best-practices)

---

## 🎯 Core Concepts

### 1. State Classes

States are the central piece of NgXS, managing a slice of application state.

```typescript
@State<TodoStateModel>({
  name: 'todos',
  defaults: {
    todos: [],
    loading: false,
    error: null,
  },
})
@Injectable()
export class TodoState {
  // Selectors, Actions, Lifecycle hooks
}
```

**Key Points:**

- `@State` decorator defines state name and defaults
- State classes must be registered in `provideStore()`
- States are injectable services
- Each state manages its own slice

### 2. State Model (Interface)

Defines the shape of your state:

```typescript
export interface TodoStateModel {
  todos: Todo[]; // Data
  selectedTodo: Todo | null; // UI state
  loading: boolean; // Async state
  error: string | null; // Error handling
  lastUpdated: Date | null; // Metadata
}
```

---

## 🔄 State Management

### setState vs patchState

```typescript
// setState - Replace entire state
ctx.setState({ todos: [], loading: false, error: null });

// patchState - Update specific properties (shallow merge)
ctx.patchState({ loading: true });
```

### State Operators

Immutable update operators from `@ngxs/store/operators`:

```typescript
// patch() - Update object properties
ctx.setState(
  patch({
    loading: false,
    todos: append([newTodo]),
  })
);

// append() - Add to end of array
todos: append([item1, item2]);

// insertItem() - Insert at specific index
todos: insertItem(newTodo, 0); // Insert at beginning

// updateItem() - Update array item
todos: updateItem<Todo>(
  (todo) => todo.id === id, // Predicate
  updatedTodo // New value
);

// removeItem() - Remove from array
todos: removeItem<Todo>((todo) => todo.id === id);

// iif() - Conditional operator
count: iif<number>(
  (state) => state.count > 0, // Condition
  decrement, // True branch
  0 // False branch
);

// compose() - Combine operators
todos: compose(
  removeItem((todo) => todo.completed),
  append([newTodo])
);
```

---

## 🎬 Actions

### Basic Actions

```typescript
export class AddTodo {
  static readonly type = '[Todo] Add';
  constructor(public payload: { title: string }) {}
}
```

### Action Metadata

Actions can have metadata for plugins/interceptors:

```typescript
export class SetTodoPriority {
  static readonly type = '[Todo] Set Priority';

  static readonly metadata = {
    undoable: true, // Enable undo/redo
    trackable: true, // Track in analytics
    category: 'modification',
  };

  constructor(public payload: { id: string; priority: TodoPriority }) {}
}
```

### Action Lifecycle Options

```typescript
// Cancel uncompleted actions (useful for search)
@Action(SearchTodos, { cancelUncompleted: true })
searchTodos(ctx, action) {
  return this.api.search(action.payload);
}
```

### Async Action Trio Pattern

```typescript
// 1. Initiate
export class LoadTodos {
  static readonly type = '[Todo] Load';
}

// 2. Success
export class LoadTodosSuccess {
  static readonly type = '[Todo] Load Success';
  constructor(public payload: Todo[]) {}
}

// 3. Error
export class LoadTodosError {
  static readonly type = '[Todo] Load Error';
  constructor(public payload: string) {}
}
```

---

## 🔍 Selectors

### Basic Selectors

```typescript
@Selector()
static getAllTodos(state: TodoStateModel): Todo[] {
  return state.todos;
}
```

### Computed Selectors

```typescript
@Selector()
static getCompletionPercentage(state: TodoStateModel): number {
  if (state.todos.length === 0) return 0;
  const completed = state.todos.filter(t => t.completed).length;
  return Math.round((completed / state.todos.length) * 100);
}
```

### Composite Selectors (Multiple States)

```typescript
@Selector([FilterState, TodoState])
static getFilteredTodos(filterState, todoState) {
  return todoState.todos.filter(/* apply filters */);
}
```

### Dynamic Selectors (with Parameters)

```typescript
static getTodosByCategory(category: string) {
  return createSelector([TodoState], (state: TodoStateModel) => {
    return state.todos.filter(t => t.category === category);
  });
}

// Usage:
this.workTodos$ = this.store.select(TodoState.getTodosByCategory('work'));
```

### Selector Usage in Components

```typescript
// Method 1: @Select decorator
@Select(TodoState.getAllTodos) todos$!: Observable<Todo[]>;

// Method 2: store.select()
todos$ = this.store.select(TodoState.getAllTodos);

// Method 3: Snapshot (synchronous)
const todos = this.store.selectSnapshot(TodoState.getAllTodos);

// Method 4: Dynamic selector
categoryTodos$ = this.store.select(TodoState.getTodosByCategory('work'));
```

---

## ⚡ Lifecycle Hooks

### ngxsOnInit

Called when state is initialized (before any actions):

```typescript
export class TodoState implements NgxsOnInit {
  ngxsOnInit(ctx: StateContext<TodoStateModel>) {
    console.log('State initialized');
    ctx.dispatch(new LoadTodos()); // Load initial data
  }
}
```

### ngxsAfterBootstrap

Called after Angular app bootstrap completes:

```typescript
export class TodoState implements NgxsAfterBootstrap {
  ngxsAfterBootstrap(ctx: StateContext<TodoStateModel>) {
    console.log('App bootstrapped');
    // Setup listeners, subscriptions, etc.
  }
}
```

---

## 🔌 Plugins

### Official Plugins

#### 1. Logger Plugin

Logs all actions and state changes (dev only):

```typescript
withNgxsLoggerPlugin({
  disabled: !isDevMode(),
  collapsed: true,
  logger: console,
});
```

#### 2. Redux DevTools Plugin

Browser extension integration:

```typescript
withNgxsReduxDevtoolsPlugin({
  disabled: !isDevMode(),
  maxAge: 25, // Keep last 25 state changes
  name: 'My App',
});
```

#### 3. Storage Plugin

Persist state to localStorage/sessionStorage:

```typescript
withNgxsStoragePlugin({
  keys: [
    'todos', // Persist entire todos state
    {
      key: 'filter.filter', // Persist only filter.filter
      engine: sessionStorage, // Use sessionStorage
    },
  ],
});
```

### Custom Plugins

```typescript
@Injectable()
export class CustomPlugin implements NgxsPlugin {
  handle(state: any, action: any, next: any) {
    console.log('Action:', action);
    const result = next(state, action);
    result.subscribe((newState) => {
      console.log('New state:', newState);
    });
    return result;
  }
}
```

---

## 🚀 Advanced Patterns

### 1. Optimistic Updates

Update UI immediately, rollback on error:

```typescript
@Action(OptimisticUpdateTodo)
optimisticUpdate(ctx, action) {
  const state = ctx.getState();
  const original = state.todos.find(t => t.id === action.payload.id);

  // 1. Update UI immediately
  ctx.setState(patch({
    todos: updateItem(todo => todo.id === action.payload.id, updatedTodo)
  }));

  // 2. Make API call
  return this.api.update(updatedTodo).pipe(
    tap(() => console.log('Success')),
    catchError(error => {
      // 3. Rollback on error
      ctx.setState(patch({
        todos: updateItem(todo => todo.id === action.payload.id, original)
      }));
      return of();
    })
  );
}
```

### 2. Undo/Redo

State history management:

```typescript
// Save snapshot before mutation
@Action(UpdateTodo)
updateTodo(ctx, action) {
  this.store.dispatch(new SaveSnapshot({
    stateName: 'todos',
    snapshot: ctx.getState()
  }));

  // Perform update
  ctx.setState(/* ... */);
}

// Undo/Redo actions
this.store.dispatch(new Undo());
this.store.dispatch(new Redo());
```

### 3. Batch Operations

```typescript
@Action(BatchUpdateTodos)
batchUpdate(ctx, action) {
  let todos = [...ctx.getState().todos];

  action.payload.forEach(update => {
    const index = todos.findIndex(t => t.id === update.id);
    if (index !== -1) {
      todos[index] = { ...todos[index], ...update.changes };
    }
  });

  ctx.patchState({ todos });
}
```

### 4. State Reset

```typescript
@Action(ResetState)
reset(ctx) {
  ctx.setState({
    todos: [],
    loading: false,
    error: null,
    // ... all defaults
  });
}

// Or use store.reset()
this.store.reset({
  todos: { /* new state */ }
});
```

### 5. Action Composition

Dispatch actions from other actions:

```typescript
@Action(ToggleTodo)
toggleTodo(ctx, action) {
  const todo = ctx.getState().todos.find(t => t.id === action.payload);

  // Dispatch another action
  return ctx.dispatch(new UpdateTodo({
    id: action.payload,
    changes: { completed: !todo.completed }
  }));
}
```

### 6. Cancellable Actions

```typescript
@Action(SearchTodos, { cancelUncompleted: true })
searchTodos(ctx, action) {
  return of(action.payload).pipe(
    debounceTime(300),  // Wait 300ms
    switchMap(term => this.api.search(term))
  );
}
```

---

## 📡 Action Streams

Listen to action lifecycle in components:

```typescript
constructor(private actions$: Actions) {
  // Listen to ALL actions
  this.actions$.subscribe(action => {
    console.log('Action:', action);
  });

  // Listen to successful actions
  this.actions$.pipe(
    ofActionSuccessful(AddTodo, UpdateTodo)
  ).subscribe(() => {
    console.log('CRUD success');
  });

  // Listen to dispatched actions (before handling)
  this.actions$.pipe(
    ofActionDispatched(LoadTodos)
  ).subscribe(() => {
    console.log('Loading...');
  });

  // Listen to completed actions
  this.actions$.pipe(
    ofActionCompleted(LoadTodos)
  ).subscribe(result => {
    if (result.error) {
      console.error('Failed');
    } else {
      console.log('Success');
    }
  });

  // Listen to errored actions
  this.actions$.pipe(
    ofActionErrored(LoadTodos)
  ).subscribe(error => {
    console.error('Error:', error);
  });

  // Listen to cancelled actions
  this.actions$.pipe(
    ofActionCanceled(SearchTodos)
  ).subscribe(() => {
    console.log('Search cancelled');
  });
}
```

---

## 📊 Usage Examples

### Component Integration

```typescript
export class TodoComponent implements OnInit {
  private store = inject(Store);
  private actions$ = inject(Actions);

  // Observables
  todos$ = this.store.select(TodoState.getAllTodos);
  loading$ = this.store.select(TodoState.getLoading);
  stats$ = this.store.select(TodoState.getTodoStats);

  // OR use @Select decorator
  @Select(TodoState.getAllTodos) todos$!: Observable<Todo[]>;

  ngOnInit() {
    // Dispatch on init
    this.store.dispatch(new LoadTodos());

    // Listen to action completion
    this.actions$.pipe(ofActionSuccessful(AddTodo)).subscribe(() => {
      console.log('Todo added!');
    });
  }

  // Dispatch actions
  addTodo(title: string) {
    this.store.dispatch(new AddTodo({ title }));
  }

  // Dispatch multiple
  resetApp() {
    this.store.dispatch([new ResetTodoState(), new ClearFilter(), new ClearHistory()]);
  }

  // Wait for completion
  async loadData() {
    try {
      await this.store.dispatch(new LoadTodos()).toPromise();
      console.log('Loaded!');
    } catch (error) {
      console.error('Failed:', error);
    }
  }

  // Get snapshot (sync)
  getTodoCount(): number {
    return this.store.selectSnapshot(TodoState.getTotalCount);
  }

  // Conditional dispatch
  loadIfNeeded() {
    const loading = this.store.selectSnapshot(TodoState.getLoading);
    if (!loading) {
      this.store.dispatch(new LoadTodos());
    }
  }
}
```

---

## ✅ Best Practices

### 1. State Structure

```typescript
// ✅ Good - Flat, normalized
interface State {
  todos: Todo[];
  selectedId: string | null;
  loading: boolean;
}

// ❌ Bad - Nested, denormalized
interface State {
  todos: {
    items: {
      [id: string]: {
        data: Todo;
        meta: { loading: boolean };
      };
    };
  };
}
```

### 2. Action Naming

```typescript
// ✅ Good - Descriptive, categorized
'[Todo] Add';
'[Todo] Update';
'[Todo API] Load Success';

// ❌ Bad - Vague, generic
'Add';
'Update';
'Success';
```

### 3. Selector Performance

```typescript
// ✅ Good - Memoized, pure function
@Selector()
static getCompletedTodos(state: State) {
  return state.todos.filter(t => t.completed);
}

// ❌ Bad - Returns new array every time
@Selector()
static getCompletedTodos(state: State) {
  return state.todos.filter(t => t.completed).slice(); // Unnecessary slice()
}
```

### 4. Immutability

```typescript
// ✅ Good - Immutable update
ctx.setState(
  patch({
    todos: append([newTodo]),
  })
);

// ❌ Bad - Mutates state
const state = ctx.getState();
state.todos.push(newTodo);
```

### 5. Error Handling

```typescript
// ✅ Good - Dispatch error action
@Action(LoadTodos)
load(ctx) {
  return this.api.getTodos().pipe(
    tap(todos => ctx.dispatch(new LoadTodosSuccess(todos))),
    catchError(error => {
      ctx.dispatch(new LoadTodosError(error.message));
      return of();
    })
  );
}
```

### 6. State Reset

```typescript
// ✅ Good - Reset to defaults
@Action(Reset)
reset(ctx) {
  ctx.setState(defaults); // Use predefined defaults
}

// ❌ Bad - Manual reset (error-prone)
@Action(Reset)
reset(ctx) {
  ctx.setState({
    todos: [],
    loading: false,
    // Easy to forget properties!
  });
}
```

---

## 🎓 Learning Checklist

- [ ] Understand state, actions, selectors flow
- [ ] Create state classes with @State decorator
- [ ] Define action classes with static type
- [ ] Implement @Selector for reading state
- [ ] Handle actions with @Action decorator
- [ ] Use state operators (patch, append, updateItem, etc.)
- [ ] Implement async action trio pattern
- [ ] Create composite selectors
- [ ] Implement dynamic selectors with parameters
- [ ] Use lifecycle hooks (ngxsOnInit, ngxsAfterBootstrap)
- [ ] Configure official plugins (logger, devtools, storage)
- [ ] Create custom plugins
- [ ] Implement optimistic updates
- [ ] Add undo/redo functionality
- [ ] Use action streams with Actions service
- [ ] Understand select vs selectSnapshot
- [ ] Master action metadata and options
- [ ] Implement cancellable actions
- [ ] Create batch operations
- [ ] Test state classes

---

## 📚 Additional Resources

- [Official NgXS Docs](https://www.ngxs.io/)
- [NgXS GitHub](https://github.com/ngxs/store)
- [Redux DevTools](https://github.com/reduxjs/redux-devtools)
- [RxJS Docs](https://rxjs.dev/)

---

## 🎯 Key Takeaways

1. **NgXS is Redux for Angular** - Built with Angular patterns in mind
2. **Type-Safe** - Full TypeScript support throughout
3. **RxJS Integration** - Async operations are first-class citizens
4. **Memoized Selectors** - Performance built-in
5. **Plugin System** - Extensible architecture
6. **DevTools** - Time-travel debugging
7. **Testable** - Pure functions make testing easy
8. **Modular** - Split states by feature
9. **Lifecycle Hooks** - Initialize state properly
10. **Action Streams** - React to any action in the system

---

**You've now learned ALL major NgXS features! 🎉**

This project demonstrates enterprise-level state management patterns. Use these concepts to build scalable, maintainable Angular applications.

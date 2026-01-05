# NgXS Learning Guide

This guide explains the NgXS state management flow in this Todo application.

## 📚 What is NgXS?

NgXS is a state management pattern + library for Angular. It's inspired by Redux but designed specifically for Angular with:

- **Decorators** for cleaner syntax
- **TypeScript-first** approach
- **RxJS integration** for async operations
- **Modular architecture** with states, actions, and selectors

## 🔄 The Complete NgXS Flow

```
┌─────────────┐
│  Component  │
└──────┬──────┘
       │ 1. User clicks button
       │
       ▼
┌─────────────────────────────┐
│ store.dispatch(new Action()) │ ← Action dispatched
└──────────────┬──────────────┘
               │
               ▼
┌──────────────────────────┐
│   @Action Handler        │ ← State class handles action
│   in State Class         │
└──────────┬───────────────┘
           │
           ├─► 2a. Update state (setState/patchState)
           │
           └─► 2b. Call service (optional)
                    │
                    ▼
           ┌────────────────┐
           │    Service     │ ← Makes API/localStorage calls
           │  (async call)  │
           └────────┬───────┘
                    │
                    ▼
           ┌────────────────────┐
           │ Success/Error      │ ← Handle response
           │ dispatch Actions   │
           └────────┬───────────┘
                    │
                    ▼
           ┌────────────────┐
           │  Update State  │ ← Final state update
           └────────┬───────┘
                    │
                    ▼
           ┌────────────────┐
           │   Selectors    │ ← Compute derived data
           │   (memoized)   │
           └────────┬───────┘
                    │
                    ▼
           ┌────────────────┐
           │  Component $   │ ← Observable updates view
           │   (auto-update)│
           └────────────────┘
```

## 🗂️ Project Structure

```
src/app/
├── models/                    # Data structures
│   ├── todo.model.ts         # Todo interface & enums
│   └── filter.model.ts       # Filter configuration
│
├── store/
│   ├── actions/              # Action classes (commands)
│   │   ├── todo.actions.ts   # Todo CRUD actions
│   │   └── filter.actions.ts # Filter/sort actions
│   │
│   ├── states/               # State management classes
│   │   ├── todo.state.ts     # Todo state + handlers
│   │   └── filter.state.ts   # Filter state + handlers
│   │
│   └── plugins/              # NgXS plugins
│       └── local-storage.plugin.ts  # Auto-save to localStorage
│
└── services/                 # Data access layer
    └── todo.service.ts       # API/localStorage calls
```

## 🎯 Core Concepts

### 1. Models (Interfaces)

Define the shape of your data and state.

```typescript
// What a todo looks like
interface Todo { id, title, completed, ... }

// What the state slice looks like
interface TodoStateModel { todos: Todo[], loading, error, ... }
```

**Files:** `models/todo.model.ts`, `models/filter.model.ts`

### 2. Actions (Commands)

Actions describe **what should happen**. They're like events or commands.

```typescript
// Creating an action
export class AddTodo {
  static readonly type = '[Todo] Add';
  constructor(public payload: { title: string; ... }) {}
}

// Dispatching from component
this.store.dispatch(new AddTodo({ title: 'Learn NgXS' }));
```

**Naming Convention:** `[Feature] Action` - e.g., `[Todo] Add`, `[Filter] Set`

**Files:** `store/actions/todo.actions.ts`, `store/actions/filter.actions.ts`

### 3. States (State Management)

States **handle actions** and **manage data**. They're decorated classes with:

- `@State` - Defines state name and initial values
- `@Selector` - Methods to read state
- `@Action` - Methods to handle actions

```typescript
@State<TodoStateModel>({
  name: 'todos',
  defaults: { todos: [], loading: false, ... }
})
export class TodoState {
  // Read state
  @Selector()
  static getAllTodos(state: TodoStateModel) {
    return state.todos;
  }

  // Handle action
  @Action(AddTodo)
  addTodo(ctx: StateContext<TodoStateModel>, action: AddTodo) {
    // Update state immutably
    ctx.setState(patch({
      todos: append([newTodo])
    }));
  }
}
```

**Files:** `store/states/todo.state.ts`, `store/states/filter.state.ts`

### 4. Selectors (Reading State)

Selectors are **memoized** methods that read from state. They only recompute when state changes.

```typescript
// Static selector
@Selector()
static getAllTodos(state: TodoStateModel) {
  return state.todos;
}

// Composite selector (combines multiple states)
@Selector([FilterState, TodoState])
static getFilteredTodos(filterState, todoState) {
  return todoState.todos.filter(...);  // Apply filters
}

// Dynamic selector (with parameters)
static getTodosByCategory(category: string) {
  return createSelector([TodoState], (state) => {
    return state.todos.filter(t => t.category === category);
  });
}

// Using in component
this.todos$ = this.store.select(TodoState.getAllTodos);
this.workTodos$ = this.store.select(TodoState.getTodosByCategory('work'));
```

### 5. Services (Data Access)

Services handle **external interactions** (API calls, localStorage, etc.). States call services, not components.

```typescript
@Injectable({ providedIn: 'root' })
export class TodoService {
  getTodos(): Observable<Todo[]> {
    return this.http.get<Todo[]>('/api/todos');
  }
}

// Used in state action handler
@Action(LoadTodos)
loadTodos(ctx: StateContext<TodoStateModel>) {
  return this.todoService.getTodos().pipe(
    tap(todos => ctx.patchState({ todos }))
  );
}
```

**File:** `services/todo.service.ts`

### 6. Plugins (Cross-Cutting Concerns)

Plugins intercept **every action** and can add behavior like logging, persistence, etc.

```typescript
@Injectable()
export class LocalStoragePlugin implements NgxsPlugin {
  handle(state, action, next) {
    const result = next(state, action); // Process action
    result.subscribe((newState) => {
      localStorage.setItem('state', JSON.stringify(newState)); // Auto-save
    });
    return result;
  }
}
```

**File:** `store/plugins/local-storage.plugin.ts`

## 🔥 Key Patterns in This Project

### Pattern 1: Async Action Trio

For async operations, use three related actions:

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

// State handler
@Action(LoadTodos)
loadTodos(ctx: StateContext<TodoStateModel>) {
  ctx.patchState({ loading: true });
  return this.service.getTodos().pipe(
    tap(todos => ctx.dispatch(new LoadTodosSuccess(todos))),
    catchError(error => ctx.dispatch(new LoadTodosError(error)))
  );
}
```

### Pattern 2: Immutable State Updates

Never mutate state directly. Use operators:

```typescript
// ❌ Wrong - mutates state
state.todos.push(newTodo);

// ✅ Correct - immutable update
ctx.setState(
  patch({
    todos: append([newTodo]),
  })
);

// Other operators:
// - updateItem() - Update array item
// - removeItem() - Remove from array
// - patch() - Update object properties
```

### Pattern 3: Composite Selectors

Combine multiple state slices:

```typescript
@Selector([FilterState, TodoState])
static getFilteredTodos(filterState, todoState) {
  // Combine filter settings + todo data
  return todoState.todos.filter(/* apply filters */);
}
```

This is powerful because:

- ✅ Automatically updates when either state changes
- ✅ Memoized (cached) for performance
- ✅ Centralizes filtering logic
- ✅ Reusable across components

### Pattern 4: Action Composition

Actions can dispatch other actions:

```typescript
@Action(ToggleTodo)
toggleTodo(ctx: StateContext<TodoStateModel>, action: ToggleTodo) {
  const todo = ctx.getState().todos.find(t => t.id === action.payload);
  // Reuse UpdateTodo action
  return ctx.dispatch(new UpdateTodo({
    id: action.payload,
    changes: { completed: !todo.completed }
  }));
}
```

## 💡 Using NgXS in Components

```typescript
export class TodoListComponent {
  // Inject store
  private store = inject(Store);

  // Select data (automatically subscribes)
  todos$ = this.store.select(TodoState.getAllTodos);
  loading$ = this.store.select(TodoState.getLoading);
  filteredTodos$ = this.store.select(FilterState.getFilteredTodos);

  // Dispatch actions
  addTodo(title: string) {
    this.store.dispatch(new AddTodo({ title }));
  }

  toggleTodo(id: string) {
    this.store.dispatch(new ToggleTodo(id));
  }

  // Snapshot (non-observable)
  getTodoCount(): number {
    return this.store.selectSnapshot(TodoState.getAllTodos).length;
  }
}
```

## 🎨 State Update Methods

### `setState()` - Replace entire state

```typescript
ctx.setState({ todos: [], loading: false, error: null });
```

### `patchState()` - Update specific properties

```typescript
ctx.patchState({ loading: true }); // Only updates 'loading'
```

### `getState()` - Read current state

```typescript
const currentState = ctx.getState();
```

## 🧪 Testing NgXS

```typescript
describe('TodoState', () => {
  let store: Store;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NgxsModule.forRoot([TodoState])],
    });
    store = TestBed.inject(Store);
  });

  it('should add todo', () => {
    store.dispatch(new AddTodo({ title: 'Test' }));
    const todos = store.selectSnapshot(TodoState.getAllTodos);
    expect(todos.length).toBe(1);
  });
});
```

## 🚀 Benefits of NgXS

1. **Centralized State** - Single source of truth
2. **Predictable** - Actions → State changes → UI updates
3. **Debuggable** - See every action in Redux DevTools
4. **Testable** - Pure functions, easy to test
5. **Type-Safe** - Full TypeScript support
6. **Async-Friendly** - Built-in RxJS integration
7. **Modular** - Easy to split into feature modules

## 📖 Learning Path

1. ✅ Understand the flow: Component → Action → State → Selector → Component
2. ✅ Read `models/` - See data structures
3. ✅ Read `actions/` - See what commands exist
4. ✅ Read `states/` - See how actions are handled
5. ✅ Read `services/` - See data access
6. ✅ Read `plugins/` - See cross-cutting concerns
7. 🔄 Build a feature end-to-end
8. 🔍 Debug with Redux DevTools

## 🛠️ Useful Commands

```bash
# Install NgXS
npm install @ngxs/store

# Redux DevTools (for debugging)
npm install @ngxs/devtools-plugin

# Logger (for development)
npm install @ngxs/logger-plugin
```

## 📚 Resources

- [NgXS Documentation](https://www.ngxs.io/)
- [Redux DevTools](https://github.com/reduxjs/redux-devtools)
- [RxJS Documentation](https://rxjs.dev/)

---

**Happy Learning! 🎉**

Remember: NgXS might seem complex at first, but it brings **predictability, testability, and scalability** to your Angular apps. Take it one concept at a time!

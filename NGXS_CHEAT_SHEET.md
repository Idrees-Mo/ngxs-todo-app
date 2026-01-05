# NgXS Quick Reference Cheat Sheet

## 🔧 Setup

```typescript
// app.config.ts
import { provideStore } from '@ngxs/store';
import { withNgxsLoggerPlugin } from '@ngxs/logger-plugin';
import { withNgxsReduxDevtoolsPlugin } from '@ngxs/devtools-plugin';
import { withNgxsStoragePlugin } from '@ngxs/storage-plugin';

export const appConfig: ApplicationConfig = {
  providers: [
    provideStore(
      [TodoState, FilterState], // Register states
      { developmentMode: isDevMode() },
      withNgxsLoggerPlugin(),
      withNgxsReduxDevtoolsPlugin(),
      withNgxsStoragePlugin({ keys: ['todos'] })
    ),
  ],
};
```

## 📦 State

```typescript
@State<StateModel>({
  name: 'stateName',
  defaults: {
    /* initial state */
  },
})
@Injectable()
export class MyState implements NgxsOnInit, NgxsAfterBootstrap {
  ngxsOnInit(ctx: StateContext<StateModel>) {
    // Initialize state
  }

  ngxsAfterBootstrap(ctx: StateContext<StateModel>) {
    // After app bootstrap
  }
}
```

## 🎬 Actions

```typescript
// Simple action
export class MyAction {
  static readonly type = '[Feature] Action';
  constructor(public payload: any) {}
}

// With metadata
export class TrackedAction {
  static readonly type = '[Feature] Tracked';
  static readonly metadata = { undoable: true };
  constructor(public payload: any) {}
}
```

## 🔍 Selectors

```typescript
// Basic
@Selector()
static getData(state: StateModel) {
  return state.data;
}

// Computed
@Selector()
static getCount(state: StateModel): number {
  return state.items.length;
}

// Composite (multiple states)
@Selector([StateA, StateB])
static combined(stateA, stateB) {
  return { /* combine data */ };
}

// Dynamic (with parameters)
static getById(id: string) {
  return createSelector([MyState], (state: StateModel) => {
    return state.items.find(item => item.id === id);
  });
}
```

## ⚡ Action Handlers

```typescript
// Basic
@Action(MyAction)
handleAction(ctx: StateContext<StateModel>, action: MyAction) {
  ctx.patchState({ data: action.payload });
}

// Async
@Action(LoadData)
loadData(ctx: StateContext<StateModel>) {
  ctx.patchState({ loading: true });

  return this.api.getData().pipe(
    tap(data => ctx.dispatch(new LoadDataSuccess(data))),
    catchError(error => ctx.dispatch(new LoadDataError(error)))
  );
}

// With options
@Action(Search, { cancelUncompleted: true })
search(ctx, action) {
  return this.api.search(action.payload).pipe(
    debounceTime(300)
  );
}

// Action composition
@Action(ComplexAction)
complex(ctx) {
  return ctx.dispatch([
    new Action1(),
    new Action2(),
    new Action3()
  ]);
}
```

## 🛠️ State Operators

```typescript
import { patch, append, updateItem, removeItem, insertItem, iif } from '@ngxs/store/operators';

// patch() - Update properties
ctx.setState(patch({ loading: false }));

// append() - Add to array
ctx.setState(
  patch({
    items: append([newItem]),
  })
);

// insertItem() - Insert at index
ctx.setState(
  patch({
    items: insertItem(newItem, 0),
  })
);

// updateItem() - Update in array
ctx.setState(
  patch({
    items: updateItem<Item>(
      (item) => item.id === id, // Predicate
      { ...item, updated: true } // New value
    ),
  })
);

// removeItem() - Remove from array
ctx.setState(
  patch({
    items: removeItem<Item>((item) => item.id === id),
  })
);

// iif() - Conditional
ctx.setState(
  patch({
    count: iif<number>((state) => state.count > 0, decrement, 0),
  })
);
```

## 💻 Component Usage

```typescript
export class MyComponent {
  private store = inject(Store);
  private actions$ = inject(Actions);

  // Method 1: @Select decorator
  @Select(MyState.getData) data$!: Observable<any>;

  // Method 2: store.select()
  data$ = this.store.select(MyState.getData);

  // Method 3: Snapshot (sync)
  getData() {
    return this.store.selectSnapshot(MyState.getData);
  }

  // Method 4: Dynamic selector
  item$ = this.store.select(MyState.getById('123'));

  // Dispatch action
  doAction() {
    this.store.dispatch(new MyAction(payload));
  }

  // Dispatch multiple
  doMultiple() {
    this.store.dispatch([new Action1(), new Action2()]);
  }

  // Wait for completion
  async doAsync() {
    await this.store.dispatch(new MyAction()).toPromise();
    console.log('Done!');
  }

  // Listen to actions
  ngOnInit() {
    this.actions$.pipe(ofActionSuccessful(MyAction)).subscribe(() => {
      console.log('Success!');
    });
  }
}
```

## 📡 Action Streams

```typescript
import { Actions, ofActionSuccessful, ofActionDispatched, ofActionCompleted } from '@ngxs/store';

constructor(private actions$: Actions) {
  // All actions
  this.actions$.subscribe(action => console.log(action));

  // Successful only
  this.actions$.pipe(
    ofActionSuccessful(MyAction, OtherAction)
  ).subscribe(() => console.log('Success'));

  // Dispatched (before handling)
  this.actions$.pipe(
    ofActionDispatched(MyAction)
  ).subscribe(() => console.log('Dispatched'));

  // Completed (success or error)
  this.actions$.pipe(
    ofActionCompleted(MyAction)
  ).subscribe(result => {
    if (result.error) {
      console.error('Error:', result.error);
    } else {
      console.log('Success:', result.result);
    }
  });
}
```

## 🔌 Custom Plugin

```typescript
@Injectable()
export class MyPlugin implements NgxsPlugin {
  handle(state: any, action: any, next: any) {
    console.log('Before:', state);
    const result = next(state, action);
    result.subscribe(newState => {
      console.log('After:', newState);
    });
    return result;
  }
}

// Register in app.config.ts
providers: [
  provideStore([...], {}, ...),
  MyPlugin
]
```

## 🎯 Common Patterns

### Optimistic Update

```typescript
@Action(Update)
update(ctx, action) {
  const original = ctx.getState().item;

  // Update immediately
  ctx.patchState({ item: action.payload });

  return this.api.update(action.payload).pipe(
    catchError(error => {
      // Rollback on error
      ctx.patchState({ item: original });
      return of();
    })
  );
}
```

### Undo/Redo

```typescript
// Before mutation
this.store.dispatch(
  new SaveSnapshot({
    stateName: 'myState',
    snapshot: ctx.getState(),
  })
);

// Undo/Redo
this.store.dispatch(new Undo());
this.store.dispatch(new Redo());
```

### Reset State

```typescript
@Action(Reset)
reset(ctx) {
  ctx.setState({
    // Return to defaults
    ...defaultState
  });
}
```

### Batch Operations

```typescript
@Action(BatchUpdate)
batchUpdate(ctx, action) {
  action.payload.forEach(update => {
    // Apply each update
  });
  ctx.patchState({ items: updatedItems });
}
```

## 🧪 Testing

```typescript
describe('MyState', () => {
  let store: Store;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NgxsModule.forRoot([MyState])],
    });
    store = TestBed.inject(Store);
  });

  it('should add item', () => {
    store.dispatch(new AddItem({ name: 'Test' }));

    const items = store.selectSnapshot(MyState.getItems);
    expect(items.length).toBe(1);
    expect(items[0].name).toBe('Test');
  });

  it('should handle async', async () => {
    await store.dispatch(new LoadItems()).toPromise();

    const items = store.selectSnapshot(MyState.getItems);
    expect(items.length).toBeGreaterThan(0);
  });
});
```

## 📋 Checklist

- [ ] Define state model interface
- [ ] Create state class with @State
- [ ] Add default state values
- [ ] Create action classes
- [ ] Implement @Selector methods
- [ ] Implement @Action handlers
- [ ] Use immutable operators
- [ ] Handle async with trio pattern
- [ ] Add lifecycle hooks if needed
- [ ] Configure plugins
- [ ] Test state logic
- [ ] Use in components

## 🚨 Common Mistakes

❌ Mutating state directly

```typescript
state.items.push(newItem); // WRONG!
```

✅ Use immutable operators

```typescript
ctx.setState(patch({ items: append([newItem]) })); // RIGHT!
```

❌ Not handling errors

```typescript
return this.api.load(); // WRONG!
```

✅ Always handle errors

```typescript
return this.api.load().pipe(
  catchError((error) => {
    ctx.dispatch(new LoadError(error));
    return of();
  })
);
```

❌ Subscribing in action handlers

```typescript
this.api.load().subscribe((data) => ctx.patchState({ data })); // WRONG!
```

✅ Return observable

```typescript
return this.api.load().pipe(tap((data) => ctx.patchState({ data }))); // RIGHT!
```

## 📚 Resources

- [NgXS Docs](https://www.ngxs.io/)
- [GitHub](https://github.com/ngxs/store)
- [Examples](https://github.com/ngxs/store/tree/master/integration)

---

**Print this and keep it handy! 📄**

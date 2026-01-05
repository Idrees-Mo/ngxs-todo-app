# NgXS Todo App - Complete Learning Project 🎓

A comprehensive Angular application demonstrating **ALL major NgXS features** for state management learning.

## 🎯 What's Covered

This project is a complete reference for NgXS, covering:

### Core Features

- ✅ State management with `@State` decorator
- ✅ Actions (simple, async, with metadata)
- ✅ Selectors (basic, computed, composite, dynamic)
- ✅ State operators (patch, append, updateItem, removeItem, etc.)
- ✅ Lifecycle hooks (ngxsOnInit, ngxsAfterBootstrap)

### Advanced Features

- ✅ Official plugins (Logger, DevTools, Storage)
- ✅ Custom plugins
- ✅ Action streams and lifecycle
- ✅ Optimistic updates
- ✅ Undo/Redo functionality
- ✅ Batch operations
- ✅ Cancellable actions
- ✅ State reset
- ✅ Action metadata
- ✅ Composite selectors
- ✅ Dynamic selectors with parameters

### Patterns Demonstrated

- ✅ Async action trio pattern (Load/Success/Error)
- ✅ Optimistic UI updates with rollback
- ✅ State history management (time-travel)
- ✅ Entity-like patterns
- ✅ Normalized state structure
- ✅ Error handling patterns
- ✅ Loading state management

## 📁 Project Structure

```
src/app/
├── models/                         # Data models & interfaces
│   ├── todo.model.ts              # Todo & state models
│   └── filter.model.ts            # Filter configuration
│
├── store/
│   ├── actions/                   # Action classes
│   │   ├── todo.actions.ts        # 20+ todo actions
│   │   └── filter.actions.ts      # Filter actions
│   │
│   ├── states/                    # State management
│   │   ├── todo.state.ts          # Main todo state (lifecycle, selectors, handlers)
│   │   ├── filter.state.ts        # Filter state (composite selectors)
│   │   └── undo-redo.state.ts     # History management
│   │
│   └── plugins/                   # NgXS plugins
│       └── local-storage.plugin.ts # Custom persistence
│
├── services/                      # Data layer
│   ├── todo.service.ts            # API/localStorage service
│   └── notification.service.ts    # UI notifications
│
├── components/                    # Example components
│   └── advanced-ngxs-examples.component.ts  # Feature showcase
│
└── app.config.ts                  # NgXS configuration
```

## 📚 Documentation

### Main Guides

1. **[NGXS_LEARNING_GUIDE.md](NGXS_LEARNING_GUIDE.md)** - Original learning guide with flow diagrams
2. **[NGXS_COMPLETE_GUIDE.md](NGXS_COMPLETE_GUIDE.md)** - Comprehensive feature documentation
3. **[NGXS_CHEAT_SHEET.md](NGXS_CHEAT_SHEET.md)** - Quick reference for daily use

### Code Comments

Every file is extensively commented explaining:

- What each feature does
- Why it's structured that way
- How it fits into NgXS patterns
- When to use each pattern

## 🚀 Getting Started

### Installation

```bash
npm install
```

### Development Server

```bash
npm start
```

Navigate to `http://localhost:4200/`

### Build

```bash
npm run build
```

## 📖 Learning Path

### Beginner (1-2 hours)

1. Read `NGXS_LEARNING_GUIDE.md` for overview
2. Examine `models/` - Understand data structures
3. Read `actions/todo.actions.ts` - See action patterns
4. Look at basic selectors in `states/todo.state.ts`

### Intermediate (2-3 hours)

1. Study `states/todo.state.ts` - Action handlers
2. Understand state operators (patch, append, updateItem)
3. Learn async patterns (LoadTodos trio)
4. Explore `states/filter.state.ts` - Composite selectors

### Advanced (3-4 hours)

1. Study `states/undo-redo.state.ts` - Time-travel pattern
2. Examine optimistic updates in `todo.state.ts`
3. Learn action streams in `advanced-ngxs-examples.component.ts`
4. Understand plugins in `app.config.ts`
5. Review `NGXS_COMPLETE_GUIDE.md` for all features

## 🎯 Key Files to Study

### Must-Read Files (in order)

1. `models/todo.model.ts` - Data structures
2. `store/actions/todo.actions.ts` - Action patterns
3. `store/states/todo.state.ts` - Core state management
4. `store/states/filter.state.ts` - Composite selectors
5. `app.config.ts` - Plugin configuration
6. `components/advanced-ngxs-examples.component.ts` - Usage examples

## 🔥 Features Demonstrated

### State Management

- Immutable updates with operators
- State slicing and composition
- Normalized data patterns
- UI state management
- Loading/error state handling

### Selectors

- Basic selectors (`@Selector()`)
- Computed selectors (derived data)
- Composite selectors (multiple states)
- Dynamic selectors (with parameters)
- Memoization and performance

### Actions

- Simple actions
- Actions with payload
- Action metadata
- Async action patterns
- Cancellable actions
- Action composition
- Batch operations

### Advanced Patterns

- Optimistic updates with rollback
- Undo/Redo (time-travel)
- State reset
- Entity patterns
- Search with debouncing
- Batch operations
- Error recovery

### Plugins

- Official Logger Plugin
- Redux DevTools Plugin
- Storage Plugin (persistence)
- Custom plugin implementation

### Component Integration

- `@Select` decorator
- `store.select()` method
- `selectSnapshot()` for sync access
- Dynamic selectors
- Action streams
- Dispatch patterns

## 🛠️ NgXS Concepts Covered

### Core Concepts

- [x] @State decorator
- [x] StateContext API
- [x] @Selector decorator
- [x] @Action decorator
- [x] State operators
- [x] Lifecycle hooks

### Advanced Concepts

- [x] Composite selectors
- [x] Dynamic selectors
- [x] createSelector factory
- [x] Action metadata
- [x] Action options (cancelUncompleted)
- [x] Action streams (Actions service)
- [x] ofActionSuccessful/Dispatched/Completed
- [x] Plugin system
- [x] State reset
- [x] store.reset()
- [x] Optimistic updates
- [x] Undo/Redo implementation

### Patterns

- [x] Async trio pattern
- [x] Optimistic UI pattern
- [x] Time-travel debugging
- [x] Entity management
- [x] Normalized state
- [x] Error handling
- [x] Loading states
- [x] Batch operations
- [x] Action composition
- [x] State history

## 🧪 Testing

Testing patterns are demonstrated in comments. Key concepts:

- State class testing
- Action handler testing
- Selector testing
- Async action testing
- Mock services

## 📊 Statistics

- **20+ Action Classes** - Covering all use cases
- **25+ Selectors** - Basic to advanced
- **15+ Action Handlers** - Including async patterns
- **3 State Classes** - Todo, Filter, UndoRedo
- **2 Plugins** - Official + Custom
- **100+ Code Comments** - Explaining every concept

## 💡 Tips

1. **Start with the flow diagram** in `NGXS_LEARNING_GUIDE.md`
2. **Read code comments** - They explain the "why" not just "what"
3. **Use Redux DevTools** - See state changes in real-time
4. **Experiment** - Modify code and see what happens
5. **Keep cheat sheet handy** - `NGXS_CHEAT_SHEET.md`

## 🎓 What You'll Learn

By studying this project, you'll understand:

- How to structure NgXS applications
- When to use each NgXS feature
- Best practices and patterns
- How to handle complex state scenarios
- Performance optimization with memoization
- Error handling strategies
- Testing approaches
- Plugin development

## 🌟 Highlights

### Lifecycle Hooks

```typescript
ngxsOnInit(ctx: StateContext<TodoStateModel>) {
  ctx.dispatch(new LoadTodos());
}
```

### Advanced Selectors

```typescript
@Selector([FilterState, TodoState])
static getFilteredTodos(filterState, todoState) {
  // Combine multiple states
}
```

### Optimistic Updates

```typescript
// Update UI immediately, rollback on error
@Action(OptimisticUpdateTodo)
optimisticUpdate(ctx, action) {
  // Save original, update, API call, rollback if error
}
```

### Undo/Redo

```typescript
this.store.dispatch(new Undo());
this.store.dispatch(new Redo());
```

### Action Streams

```typescript
this.actions$.pipe(ofActionSuccessful(AddTodo)).subscribe(() => console.log('Success!'));
```

## 📦 Dependencies

- **@angular/core** ^20.2.0
- **@ngxs/store** ^20.1.0
- **@ngxs/devtools-plugin** ^20.1.0
- **@ngxs/logger-plugin** ^20.1.0
- **@ngxs/storage-plugin** ^20.1.0

## 🎉 Summary

This project is your **complete NgXS reference**. It demonstrates:

- ✅ All core NgXS features
- ✅ Advanced patterns and techniques
- ✅ Real-world use cases
- ✅ Best practices
- ✅ Performance optimization
- ✅ Error handling
- ✅ Testing strategies

**Start with the guides, explore the code, and become an NgXS expert! 🚀**

---

**Questions?** Check the documentation files or examine the commented code!

**Happy Learning! 🎓**

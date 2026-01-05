# NgXS Todos - Complete State Management Demo

A comprehensive Angular application demonstrating **NgXS** state management with **JSON-Server** for a realistic REST API experience.

## 🚀 Features

- **Complete NgXS Implementation**: State management with actions, selectors, and plugins
- **JSON-Server Integration**: Real REST API with CRUD operations
- **Advanced Features**:
  - Undo/Redo functionality with time-travel
  - Optimistic updates
  - Filtering and sorting
  - Bulk operations
  - Redux DevTools integration
  - Logger plugin for debugging

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn

## 🛠️ Installation

```bash
# Install dependencies
npm install
```

## 🏃 Running the Application

### Option 1: Run Both Servers Separately (Recommended)

**Terminal 1 - Start JSON-Server:**

```bash
npm run api
```

This starts the REST API on `http://localhost:3000`

**Terminal 2 - Start Angular App:**

```bash
npm start
```

This starts the Angular app on `http://localhost:4200`

### Option 2: Run Both Together

```bash
npm run dev
```

This starts both JSON-Server and Angular dev server simultaneously.

## 🗄️ Mock Data

The application comes with pre-populated mock data in `db.json`:

- 10 sample todos with various priorities, categories, and statuses
- Categories: Work, Personal, Shopping, Health, Other
- Priorities: Low, Medium, High, Urgent

You can modify `db.json` to add your own mock data.

## 🌐 API Endpoints

JSON-Server provides the following REST endpoints:

- `GET http://localhost:3000/todos` - Get all todos
- `GET http://localhost:3000/todos/:id` - Get single todo
- `POST http://localhost:3000/todos` - Create todo
- `PUT http://localhost:3000/todos/:id` - Update todo
- `DELETE http://localhost:3000/todos/:id` - Delete todo

## 🏗️ Project Structure

## 🏗️ Project Structure

```
src/app/
├── components/          # UI Components
│   ├── todo-list/      # Main container
│   ├── todo-item/      # Individual todo display
│   ├── todo-form/      # Add todo form
│   ├── todo-filters/   # Filter controls
│   └── todo-stats/     # Statistics display
├── store/
│   ├── states/         # NgXS State classes
│   │   ├── todo.state.ts      # Core todo state
│   │   ├── filter.state.ts    # Filter state
│   │   └── undo-redo.state.ts # Time-travel state
│   ├── actions/        # Action definitions
│   └── plugins/        # Custom plugins
├── services/
│   ├── todo.service.ts         # HTTP API calls
│   └── notification.service.ts # Notifications
├── models/             # TypeScript interfaces
└── app.config.ts       # NgXS configuration

db.json                 # Mock database for JSON-Server
```

## 🎯 NgXS Concepts Demonstrated

### State Management

- **State Classes**: Centralized state with `@State` decorator
- **Actions**: Dispatched events to modify state
- **Selectors**: Memoized queries to read state
- **Immutability**: State updates using state operators

### Advanced Patterns

- **Composite Selectors**: Combining multiple state slices
- **Lifecycle Hooks**: `ngxsOnInit`, `ngxsAfterBootstrap`
- **Optimistic Updates**: UI updates before API response
- **Error Handling**: Graceful error management
- **Async Operations**: RxJS integration with HTTP calls

### Plugins

- **Logger Plugin**: Logs all actions and state changes (dev mode)
- **DevTools Plugin**: Redux DevTools integration (dev mode)
- **Custom Plugins**: Time-travel undo/redo functionality

## 🔧 Building

To build the project for production:

```bash
npm run build
```

Build artifacts will be stored in the `dist/` directory.

## 🧪 Testing

```bash
npm test
```

## 📚 Learning Resources

- [NgXS Documentation](https://www.ngxs.io/)
- [JSON-Server Documentation](https://github.com/typicode/json-server)
- [Angular Documentation](https://angular.dev/)

## 🤝 Contributing

This is a learning project demonstrating NgXS best practices. Feel free to fork and experiment!

## 📝 License

This project is for educational purposes.

---

Built with ❤️ using Angular + NgXS + JSON-Server

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

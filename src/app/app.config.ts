/**
 * APP CONFIG - NgXS Setup with Official Plugins + JSON-Server
 *
 * This is where we configure the entire NgXS store and its plugins.
 *
 * Official NgXS Plugins Used:
 * 1. NgxsModule - Core store
 * 2. NgxsLoggerPlugin - Logs all actions and state changes (dev only)
 * 3. NgxsReduxDevtoolsPlugin - Redux DevTools integration (dev only)
 *
 * Note: Storage plugin is disabled since we're using JSON-Server for persistence
 */

import { ApplicationConfig, provideZoneChangeDetection, isDevMode } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideStore } from '@ngxs/store';
import { withNgxsLoggerPlugin } from '@ngxs/logger-plugin';
import { withNgxsReduxDevtoolsPlugin } from '@ngxs/devtools-plugin';

import { routes } from './app.routes';
import { TodoState } from './store/states/todo.state';
import { FilterState } from './store/states/filter.state';
import { UndoRedoState } from './store/states/undo-redo.state';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),

    // HTTP Client for API calls to JSON-Server
    provideHttpClient(withFetch()),

    // NgXS Store Configuration
    provideStore(
      // Register all state classes
      [TodoState, FilterState, UndoRedoState],

      // Store configuration options
      {
        // Development mode - enables strict checks
        developmentMode: isDevMode(),

        // Compatibility options
        selectorOptions: {
          // Suppress warnings about incorrect memoization
          suppressErrors: false,
          // Enable memoization checks in dev mode
          injectContainerState: false,
        },

        // Execution strategy - controls when state updates
        // 'NoopNgxsExecutionStrategy' (default) - immediate updates
        // 'DispatchOutsideZoneNgxsExecutionStrategy' - for performance
      },

      // NgXS Logger Plugin - Logs every action (dev only)
      withNgxsLoggerPlugin({
        disabled: !isDevMode(),
        collapsed: true, // Collapse log groups
        logger: console, // Use console for logging
      }),

      // Redux DevTools Plugin - Browser extension integration (dev only)
      withNgxsReduxDevtoolsPlugin({
        disabled: !isDevMode(),
        maxAge: 25, // Keep last 25 state changes
        name: 'NgXS Todo App',
      })

      // Storage Plugin disabled - using JSON-Server instead
      // withNgxsStoragePlugin({
      //   keys: ['todos'],
      // })
    ),
  ],
};

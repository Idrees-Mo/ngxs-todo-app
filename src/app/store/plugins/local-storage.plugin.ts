/**
 * LOCAL STORAGE PLUGIN - NgXS Plugin System
 *
 * NgXS Plugins intercept every action and can:
 * 1. Inspect state before/after actions
 * 2. Modify actions or state
 * 3. Add side effects (like persistence)
 *
 * This plugin automatically saves state to localStorage after every action.
 *
 * Plugin Lifecycle:
 * Action Dispatched → Plugin.handle() → State Updated → Plugin saves to localStorage
 *
 * Benefits:
 * - Automatic persistence without manual save() calls
 * - Centralized logic - don't need to save in every action handler
 * - State survives page refreshes
 *
 * To use this plugin, register it in app.config.ts:
 * provideStore([...], { plugins: [LocalStoragePlugin] })
 */

import { Injectable } from '@angular/core';
import { Action, StateContext, StateOperator } from '@ngxs/store';
import { NgxsPlugin } from '@ngxs/store/plugins';

@Injectable()
export class LocalStoragePlugin implements NgxsPlugin {
  private readonly STORAGE_KEY = 'ngxs_state';

  /**
   * Handle method - Called for EVERY action
   *
   * @param state - Current state before action
   * @param action - The action being dispatched
   * @param next - Function to call to continue processing
   */
  handle(state: any, action: any, next: any) {
    // Get state before action (could be used for debugging)
    const beforeState = this.getState();

    // Process action - Let NgXS handle the action normally
    const result = next(state, action);

    // Subscribe to result to save state AFTER action completes
    result.subscribe((newState: any) => {
      // Save updated state to localStorage
      this.saveState(newState);
    });

    // Return result so other plugins/selectors can process
    return result;
  }

  /**
   * Read state from localStorage
   */
  private getState(): any {
    try {
      const state = localStorage.getItem(this.STORAGE_KEY);
      return state ? JSON.parse(state) : {};
    } catch {
      return {};
    }
  }

  /**
   * Save state to localStorage
   * Called automatically after every action
   */
  private saveState(state: any): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('Error saving state to localStorage:', error);
    }
  }
}

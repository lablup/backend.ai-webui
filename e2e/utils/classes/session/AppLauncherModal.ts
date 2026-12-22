import type { SessionLauncher } from './SessionLauncher';
import { Page, expect, Locator } from '@playwright/test';

/**
 * Page Object Model for AppLauncherModal component.
 * Provides methods for interacting with the app launcher modal in E2E tests.
 */
export class AppLauncherModal {
  private readonly modalRoot: Locator;
  private readonly modal: Locator;
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.modalRoot = page.getByTestId('app-launcher-modal');
    // Use the dialog role element as the actual modal locator for visibility checks
    this.modal = page.getByRole('dialog').filter({ hasText: 'App:' });
  }

  /**
   * Opens the app launcher modal from a session.
   * This is a convenience factory method that:
   * 1. Navigates to the session list
   * 2. Waits for the session to reach RUNNING status
   * 3. Opens the session detail drawer
   * 4. Clicks the app launcher button
   * 5. Returns the AppLauncherModal instance
   *
   * @param page - Playwright Page instance
   * @param sessionLauncher - SessionLauncher instance with session info
   * @returns AppLauncherModal instance ready for interaction
   *
   * @example
   * ```typescript
   * const modal = await AppLauncherModal.openFromSession(page, sessionLauncher);
   * await modal.clickApp('ttyd');
   * ```
   */
  static async openFromSession(
    page: Page,
    sessionLauncher: SessionLauncher,
  ): Promise<AppLauncherModal> {
    // Navigate to session list
    await sessionLauncher.navigateToSessionList();

    // Wait for session to reach RUNNING status
    await sessionLauncher.waitForRunning();

    // Open session detail drawer
    const sessionDetailDrawer = await sessionLauncher.openSessionDetailDrawer();

    const appLauncherButton = sessionDetailDrawer.getByRole('button', {
      name: 'See App Dialog',
    });
    await expect(appLauncherButton).toBeVisible({ timeout: 10000 });
    await appLauncherButton.click();

    const modal = new AppLauncherModal(page);
    await modal.waitForOpen();

    return modal;
  }

  /**
   * Returns the modal locator
   */
  getModal(): Locator {
    return this.modal;
  }

  /**
   * Waits for the modal to be visible
   */
  async waitForOpen(): Promise<void> {
    // Wait for the actual modal content to be visible (the dialog role element with "App:" in title)
    await expect(this.modal).toBeVisible({ timeout: 10000 });
  }

  /**
   * Closes the modal by clicking the X button
   */
  async close(): Promise<void> {
    await this.modal.getByRole('button', { name: 'Close' }).click();
    await expect(this.modal).not.toBeVisible({ timeout: 5000 });
  }

  /**
   * Verifies the modal title contains the session name
   */
  async verifyModalTitle(sessionName: string): Promise<void> {
    await expect(
      this.modal.getByText(`App: ${sessionName}`, { exact: true }),
    ).toBeVisible();
  }

  /**
   * Verifies a category section is visible by category name
   * Categories are displayed as Typography.Title level 5
   */
  async verifyCategoryVisible(categoryName: string): Promise<void> {
    const categoryHeading = this.modal.getByRole('heading', {
      name: categoryName,
      level: 5,
    });
    await expect(categoryHeading).toBeVisible();
  }

  /**
   * Gets a category section by data-testid
   */
  getCategorySection(categoryKey: string): Locator {
    return this.modal.getByTestId(`category-${categoryKey}`);
  }

  /**
   * Verifies an app button is visible by app name
   */
  async verifyAppVisible(appName: string): Promise<void> {
    const appContainer = this.modal.getByTestId(`app-${appName}`);
    await expect(appContainer).toBeVisible();
  }

  /**
   * Gets an app button by app name (data-testid)
   */
  getAppButton(appName: string): Locator {
    return this.modal.getByTestId(`app-${appName}`).getByRole('button');
  }

  /**
   * Clicks an app button by app name
   */
  async clickApp(appName: string): Promise<void> {
    const appButton = this.getAppButton(appName);
    await appButton.click();
  }

  /**
   * Verifies the app title text is visible
   */
  async verifyAppTitle(appName: string, expectedTitle: string): Promise<void> {
    const appContainer = this.modal.getByTestId(`app-${appName}`);
    await expect(appContainer).toContainText(expectedTitle);
  }

  /**
   * Checks if the Open to Public checkbox is visible
   */
  async isOpenToPublicVisible(): Promise<boolean> {
    const checkbox = this.modal.getByText('Open to Public');
    return await checkbox.isVisible();
  }

  /**
   * Checks if the Preferred Port input is visible
   */
  async isPreferredPortVisible(): Promise<boolean> {
    const checkbox = this.modal.getByText('Try Preferred Port');
    return await checkbox.isVisible();
  }

  /**
   * Sets the Open to Public option
   */
  async setOpenToPublic(enabled: boolean): Promise<void> {
    const checkbox = this.modal
      .locator('label')
      .filter({ hasText: 'Open to Public' })
      .locator('input[type="checkbox"]');
    if (enabled) {
      await checkbox.check();
    } else {
      await checkbox.uncheck();
    }
  }

  /**
   * Sets the Preferred Port option
   */
  async setPreferredPort(port: number): Promise<void> {
    const checkbox = this.modal
      .locator('label')
      .filter({ hasText: 'Try Preferred Port' })
      .locator('input[type="checkbox"]');
    await checkbox.check();

    const portInput = this.modal.locator('input[type="number"]');
    await portInput.fill(port.toString());
  }

  /** The modal has no footer (`footer={null}`), so no OK / Cancel buttons. */
  async verifyNoFooter(): Promise<void> {
    await expect(
      this.modal.getByRole('button', { name: /^(OK|Cancel)$/ }),
    ).toHaveCount(0);
  }

  /**
   * Gets all visible app containers in the modal
   */
  async getVisibleApps(): Promise<string[]> {
    const apps = this.modal.locator('[data-testid^="app-"]');
    const count = await apps.count();
    const appNames: string[] = [];
    for (let i = 0; i < count; i++) {
      const testId = await apps.nth(i).getAttribute('data-testid');
      if (testId) {
        appNames.push(testId.replace('app-', ''));
      }
    }
    return appNames;
  }

  /** Apps render under at least one category heading, each in a grid cell. */
  async verifyGridLayout(): Promise<void> {
    await expect(
      this.modal.locator('[data-testid^="category-"]').first(),
    ).toBeVisible();
    await expect(
      this.modal.locator('[data-testid^="app-"]').first(),
    ).toBeVisible();
  }
}

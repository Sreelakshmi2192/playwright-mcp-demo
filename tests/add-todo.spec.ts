import { test, expect } from '@playwright/test';

test('add a todo and keep it active', async ({ page }) => {
  //open the page
  await page.goto('https://todo-app.tallinn-learning.ee/#/');
  // fill data
  const todoText = `Buy groceries ${Date.now()}`;
  const newTodoInput = page.getByTestId('text-input');
  await newTodoInput.fill(todoText);
  await newTodoInput.press('Enter');
  // locate todo task
  const todoItem = page.getByRole('listitem').filter({ hasText: todoText });
  //assertions
  await expect(todoItem).toBeVisible();
  await expect(todoItem.getByTestId('todo-item-toggle')).not.toBeChecked();
});

// #6 and #7: verify the Active and Completed filters.
test('filter active and completed todos', async ({ page }) => {
  await page.goto('https://todo-app.tallinn-learning.ee/#/');

  const firstTodoText = `Active task ${Date.now()}`;
  const secondTodoText = `Task to complete ${Date.now()}`;
  const newTodoInput = page.getByTestId('text-input');

  await newTodoInput.fill(firstTodoText);
  await newTodoInput.press('Enter');
  await newTodoInput.fill(secondTodoText);
  await newTodoInput.press('Enter');

  const firstTodo = page.getByRole('listitem').filter({ hasText: firstTodoText });
  const secondTodo = page.getByRole('listitem').filter({ hasText: secondTodoText });
  await secondTodo.getByTestId('todo-item-toggle').check();

  // #6: Active shows the first task and hides the completed second task.
  await page.getByRole('link', { name: 'Active' }).click();
  await expect(firstTodo).toBeVisible();
  await expect(secondTodo).toHaveCount(0);

  // #7: Completed shows the second task and hides the active first task.
  await page.getByRole('link', { name: 'Completed' }).click();
  await expect(secondTodo).toBeVisible();
  await expect(secondTodo.getByTestId('todo-item-toggle')).toBeChecked();
  await expect(firstTodo).toHaveCount(0);
});

test('delete a todo and verify it is removed', async ({ page }) => {
  await page.goto('https://todo-app.tallinn-learning.ee/#/');

  const todoText = `Task to delete ${Date.now()}`;
  const newTodoInput = page.getByTestId('text-input');
  await newTodoInput.fill(todoText);
  await newTodoInput.press('Enter');

  const todoItem = page.getByRole('listitem').filter({ hasText: todoText });
  await expect(todoItem).toBeVisible();
  await todoItem.hover();
  await todoItem.getByTestId('todo-item-button').click();

  await expect(todoItem).toHaveCount(0);
});



test('toggle all todos to completed', async ({ page }) => {
  await page.goto('https://todo-app.tallinn-learning.ee/#/');

  const firstTodoText = `First toggle task ${Date.now()}`;
  const secondTodoText = `Second toggle task ${Date.now()}`;
  const newTodoInput = page.getByTestId('text-input');

  await newTodoInput.fill(firstTodoText);
  await newTodoInput.press('Enter');
  await newTodoInput.fill(secondTodoText);
  await newTodoInput.press('Enter');

  const todoList = page.getByTestId('todo-list');
  await page.getByTestId('toggle-all').check();

  // Validate that Toggle All completed every task (#8 in the feature list).
  await expect(todoList.getByTestId('todo-item-toggle')).toHaveCount(2);
  await expect(todoList.getByTestId('todo-item-toggle').nth(0)).toBeChecked();
  await expect(todoList.getByTestId('todo-item-toggle').nth(1)).toBeChecked();
});


test('edit a todo by double-clicking its label', async ({ page }) => {
  await page.goto('https://todo-app.tallinn-learning.ee/#/');

  const originalText = `Task to edit ${Date.now()}`;
  const updatedText = `Updated task ${Date.now()}`;
  const newTodoInput = page.getByTestId('text-input');
  await newTodoInput.fill(originalText);
  await newTodoInput.press('Enter');

  const todoItem = page.getByTestId('todo-item').filter({ hasText: originalText });
  await todoItem.getByTestId('todo-item-label').dblclick();

  const editInput = page.getByTestId('todo-list').getByTestId('text-input');
  await editInput.fill(updatedText);
  await editInput.press('Enter');

  // #3: the task shows the updated text after editing.
  await expect(page.getByTestId('todo-item').filter({ hasText: updatedText })).toBeVisible();
  await expect(page.getByTestId('todo-item').filter({ hasText: originalText })).toHaveCount(0);
});


test('complete and reactivate a todo', async ({ page }) => {
  await page.goto('https://todo-app.tallinn-learning.ee/#/');

  const todoText = `Task to toggle ${Date.now()}`;
  const newTodoInput = page.getByTestId('text-input');
  await newTodoInput.fill(todoText);
  await newTodoInput.press('Enter');

  const todoItem = page.getByTestId('todo-item').filter({ hasText: todoText });
  const todoCheckbox = todoItem.getByTestId('todo-item-toggle');

  await todoCheckbox.check();
  // #2: completing the task marks it as done.
  await expect(todoCheckbox).toBeChecked();

  await todoCheckbox.uncheck();
  // #2: reactivating the task marks it as not done.
  await expect(todoCheckbox).not.toBeChecked();
});

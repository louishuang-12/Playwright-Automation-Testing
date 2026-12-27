const { test, expect } = require('@playwright/test');

const USERNAME = process.env.SAUCE_USERNAME || 'standard_user';
const PASSWORD = process.env.SAUCE_PASSWORD || 'secret_sauce';

test('user can log in, add a product to the cart and proceed to checkout', async ({ page }) => {
  await test.step('Login', async () => {
    await page.goto('/');
    await page.getByTestId('username').fill(USERNAME);
    await page.getByTestId('password').fill(PASSWORD);
    await page.getByTestId('login-button').click();
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(page.getByTestId('title')).toHaveText('Products');
  });

  const product = page.getByTestId('inventory-item').filter({ hasText: 'Sauce Labs Backpack' });
  let name = '';
  let price = '';

  await test.step('Add product to cart', async () => {
    name = await product.getByTestId('inventory-item-name').innerText();
    price = await product.getByTestId('inventory-item-price').innerText();
    await product.getByRole('button', { name: 'Add to cart' }).click();
    await expect(product.getByRole('button', { name: 'Remove' })).toBeVisible();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
  });

  await test.step('Open shopping cart', async () => {
    await page.getByTestId('shopping-cart-link').click();
    await expect(page).toHaveURL(/\/cart\.html$/);
    await expect(page.getByTestId('title')).toHaveText('Your Cart');
  });

  await test.step('Verify cart details', async () => {
    const item = page.getByTestId('inventory-item');
    await expect(item).toHaveCount(1);
    await expect(item.getByTestId('inventory-item-name')).toHaveText(name);
    await expect(item.getByTestId('item-quantity')).toHaveText('1');
    await expect(item.getByTestId('inventory-item-price')).toHaveText(price);
  });

  await test.step('Proceed to checkout', async () => {
    await page.getByTestId('checkout').click();
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    await expect(page.getByTestId('title')).toHaveText('Checkout: Your Information');
    await expect(page.getByTestId('firstName')).toBeVisible();
  });
});

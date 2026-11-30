import { test, expect } from '@playwright/test';

test('Submit Claim button flow', async ({ page }) => {
  // Enable console logging
  page.on('console', msg => console.log('[BROWSER CONSOLE]', msg.type(), msg.text()));
  page.on('pageerror', err => console.log('[BROWSER ERROR]', err.message));

  // Navigate to the web app
  await page.goto('http://localhost:8082/');
  
  // Wait for the app to load
  await page.waitForSelector('text=AI Insurance Claims', { timeout: 10000 });
  
  // Click "Submit a Claim" button
  await page.click('text=Submit a Claim');
  
  // Wait for form to appear
  await page.waitForSelector('text=Insurance Claim Form', { timeout: 5000 });
  
  // Fill in required fields
  await page.fill('input[placeholder="Enter your full name"]', 'John Doe');
  await page.fill('input[placeholder="Enter policy number"]', 'POL123456');
  await page.click('text=Car Accident'); // Select claim type
  await page.fill('input[placeholder="DD/MM/YYYY"]', '25/12/2024');
  await page.fill('textarea[placeholder="Describe what happened..."]', 'Test accident description');
  
  // Click Submit Claim button
  await page.click('text=Submit Claim');
  
  // Wait for either success or error
  await page.waitForTimeout(10000);
  
  // Check for any alert or success message
  const pageContent = await page.content();
  console.log('Final page content:', pageContent.substring(0, 5000));
});
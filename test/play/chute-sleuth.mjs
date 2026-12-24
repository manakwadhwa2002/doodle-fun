const ready = (page, text) => page.waitForFunction((t) => document.getElementById('status').textContent.includes(t), text);
export async function pointer(page, shot) {
  const counts = [7, 10, 12];
  for (let l = 0; l < 3; l++) {
    for (let i = 0; i < counts[l]; i++) {
      await ready(page, `Machine ${l + 1} of 3 · Practice ${i + 1} of`); await page.waitForTimeout(400);
      if (l === 0 && i === 1) { // swipe once
        const b = await page.locator('.board').boundingBox(), x = b.x + b.width / 2, y = b.y + b.height * 0.32;
        await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 60, y, { steps: 4 }); await page.mouse.up();
      } else await page.click(`#controls button:has-text("${i % 2 ? 'Left' : 'Right'}")`);
      if (l === 1 && i === 4) { await page.waitForTimeout(150); await shot('out'); }
    }
    for (let i = 0; i < 5; i++) { await ready(page, `Test ${i + 1} of 5`); await page.waitForTimeout(400); if (i === 3) await shot(`test${l}`); await page.click('#controls button:has-text("Left")'); if (l === 1 && i === 1) { await page.reload(); await ready(page, 'Test 3 of 5'); } }
    await page.waitForSelector('#controls button:has-text("Next machine"):visible, #controls button:has-text("See your score"):visible');
    await page.waitForTimeout(300); await shot(`rule${l}`);
    // Reloading once the rule is on screen must not offer that machine again.
    if (l === 0) { await page.reload(); continue; }
    if (l === 2) { await page.reload(); await page.waitForSelector('#controls button:has-text("See your score"):visible'); }
    await page.click('#controls button:visible');
  }
}
// Presses until the machine takes the answer: it ignores keys while an item is still falling.
async function answer(page, key) {
  const before = await page.textContent('#status');
  for (let k = 0; k < 20 && await page.textContent('#status') === before; k++) { await page.keyboard.press(key); await page.waitForTimeout(150); }
}
export async function keyboard(page) {
  for (let l = 0; l < 3; l++) {
    for (let i = 0; i < 3; i++) { await ready(page, `Machine ${l + 1} of 3 · Practice ${i + 1} of`); await answer(page, 'ArrowLeft'); }
    await ready(page, 'Practice 4 of'); await answer(page, 't');
    for (let i = 0; i < 5; i++) { await ready(page, `Test ${i + 1} of 5`); await answer(page, 'ArrowRight'); }
    await page.waitForSelector('#controls button:has-text("machine"):visible, #controls button:has-text("score"):visible'); await page.keyboard.press('Enter');
  }
}

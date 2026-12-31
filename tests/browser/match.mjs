// A whole match against the computer, from the map to the reward screen, played by hands that mash. On a computer and on a phone.
import { autoplay, browser, DESK, draw, finish, newRun, ok, open, PHONE, photo, serve, until } from '../lib.mjs';

const site = await serve();
const b = await browser();
for (const [name, size] of Object.entries({ computer: DESK, phone: PHONE })) {
  const page = await open(b, site.url, { size });
  await newRun(page);
  await page.evaluate(() => document.querySelector('#map .can').dispatchEvent(new MouseEvent('click', { bubbles: true })));
  await page.waitForSelector('#launch', { timeout: 90000 });
  await photo(page, `match-${name}-launch`);
  await draw(page, false);
  await autoplay(page);
  const froze = await until(page, () => __gb.bt?.sta, 180);
  if (froze) await photo(page, `match-${name}-freeze`);
  const end = await until(
    page,
    () => __gb.mode === 'menu' && { title: document.querySelector('#ui h2')?.textContent, state: self.STATE },
    420,
  );
  ok(
    `${name}: a match from launch to the end${end ? ` (“${end.title}”, ${end.state.freezes} freezes)` : ''}`,
    !!froze && !!end,
    await page.evaluate(() => [__gb.mode, __gb.bt?.pl?.t]),
  );
  const pace = await page.evaluate(async () => {
    const { slowTo, SEE, LEAST } = await import('/rogue/app/stasis.js');
    return [slowTo(0), slowTo(SEE / 2), slowTo(SEE * 2) * 2, slowTo(99) === LEAST];
  });
  ok(`${name}: a top thrown fast is slowed to where you can see it, and no other is`, pace.join() === '1,1,1,true', pace);
  ok(`${name}: without a complaint`, !page.errors.length, page.errors);
  await page.context().close();
}
await b.close();
site.close();
finish();

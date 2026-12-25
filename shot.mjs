import puppeteer from 'puppeteer-core';

const JD = `Frontend Engineer (Intern / Junior), Remote
We are a small SaaS team building a hiring tool.
What you will do:
- Build and ship UI in React and TypeScript with Next.js App Router
- Style with Tailwind CSS, keep components small and readable
- Call REST APIs from server route handlers, handle loading and error states
- Work with designers to turn Figma into responsive pages
What we want:
- Solid HTML, CSS and JavaScript fundamentals
- Some React and TypeScript experience, ideally Next.js
- Comfort reading API docs and debugging in the browser
- Bonus: any experience calling an LLM API (OpenAI, Gemini)
Pay: 25,000 to 40,000 per month, fully remote, 6 months.`;

const RESUME = `Krish Thakkar
Ahmedabad, India | thakkark219@gmail.com | github.com/kmt219
EDUCATION
SAL College of Engineering, Computer Science, 2023-2027 (expected 2027)
SKILLS
Languages: JavaScript, TypeScript, HTML, CSS
Frameworks: React, Tailwind CSS
PROJECTS
Ushma Healthcare - ushmahealthcare.com
- Built a 9 page hospital website with 13 service pages and a cost calculator
- Wrote all pages in HTML, CSS and JavaScript, tested on mobile
Rush Rider
- Built a browser game with React and TypeScript, single page app with keyboard controls
Predicting Top
- Contributed 3 merged pull requests to an open source prediction market dashboard
EXPERIENCE
Founding Engineer, Toornify
- Worked on the product front end for an event platform with 1M+ participants`;

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--window-size=1280,1100'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 1100, deviceScaleFactor: 1 });

await page.goto('http://localhost:3000', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 800));
await page.screenshot({ path: '/downloads/jdfit-01-empty.png', fullPage: true });
console.log('empty page title:', await page.title());

const areas = await page.$$('textarea');
console.log('textareas found:', areas.length);
await areas[0].click();
await areas[0].type(JD, { delay: 0 });
await areas[1].click();
await areas[1].type(RESUME, { delay: 0 });
await page.screenshot({ path: '/downloads/jdfit-02-filled.png', fullPage: true });

const buttons = await page.$$('button');
await buttons[0].click();
console.log('clicked check fit, waiting for result...');
await page.waitForFunction(() => {
  const el = document.querySelector('section');
  return el && el.textContent && el.textContent.includes('out of 10');
}, { timeout: 90000 });
await new Promise(r => setTimeout(r, 600));
await page.screenshot({ path: '/downloads/jdfit-03-result.png', fullPage: true });

const out = await page.evaluate(() => {
  const section = document.querySelector('section');
  const err = document.body.innerText.match(/Gemini returned[^\n]*/);
  return { resultText: section ? section.innerText : null, error: err ? err[0] : null };
});
console.log(JSON.stringify(out, null, 2));
await browser.close();

const express = require('express');
const { chromium } = require('playwright');

const app = express();
app.use(express.json());

const FLAG = process.env.FLAG || 'LKS{fakeflag}';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://frontend:80';

app.post('/visit', async (req, res) => {
  const { id } = req.body;
  if (!id || !/^[0-9a-f-]{36}$/.test(id)) {
    return res.status(400).json({ error: 'Invalid post id' });
  }

  let browser;
  try {
    browser = await chromium.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    const context = await browser.newContext();

    await context.addCookies([{
      name: 'flag',
      value: FLAG,
      domain: 'frontend',
      path: '/',
      httpOnly: false,
      sameSite: 'Lax',
    }]);

    const page = await context.newPage();
    await page.goto(`${FRONTEND_URL}/post/${id}`, { waitUntil: 'networkidle', timeout: 10000 });
    await page.waitForTimeout(3000);
    await browser.close();

    res.json({ status: 'visited' });
  } catch (err) {
    if (browser) await browser.close();
    res.status(500).json({ error: 'Bot error' });
  }
});

app.listen(4000, () => console.log('Bot on :4000'));

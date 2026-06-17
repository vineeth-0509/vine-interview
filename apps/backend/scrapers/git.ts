import { chromium } from "playwright";

export async function scrapeGithub(username: string) {
  const browser = await chromium.launch({
    headless: true,
  });

  const page = await browser.newPage();

  await page.goto(
    `https://github.com/${username}`,
    {
      waitUntil: "networkidle",
    }
  );

  const profile = await page.evaluate(() => {
    //@ts-ignore
    const name = document.querySelector("span.p-name")
        ?.textContent
        ?.trim() || "";

        //@ts-ignore
    const bio = document.querySelector(
        '[data-bio-text]'
      )?.textContent?.trim() || "";

              //@ts-ignore
    const followers = document
        .querySelector(
          'a[href$="?tab=followers"]'
        )
        ?.textContent?.trim() || "";

    //@ts-ignore
    const following = document.querySelector(
          'a[href$="?tab=following"]'
        )
        ?.textContent?.trim() || "";

    return {
      name,
      bio,
      followers,
      following,
    };
  });
  console.log(profile);

  await browser.close();

  return profile;
}

scrapeGithub("vineeth-0509");
import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { mailpitUrl, signUpAndPublishProfile } from "./account-fixtures";

test.use({ trace: "off" });

test("discover a collaborator, save a post privately, and join its discussion", async ({
  page: creator,
  browser,
  request,
  baseURL,
}) => {
  test.skip(!mailpitUrl, "Requires local Supabase and Mailpit.");
  test.setTimeout(100_000);
  const key = randomUUID().slice(0, 8);
  const title = `Build a shared materials library ${key}`;
  const skill = `Mapping ${key}`;
  const name = `Campus Designer ${key}`;
  await creator.goto("/signup?next=%2Fcreate");
  await signUpAndPublishProfile(creator, request, name, skill);
  await expect(
    creator.getByRole("heading", { name: "Post a problem" }),
  ).toBeVisible();
  await creator.getByLabel("Problem title / idea title").fill(title);
  await creator
    .getByLabel("Description", { exact: true })
    .fill("Help students locate tools and recover useful materials on campus.");
  await creator
    .getByLabel("Category", { exact: true })
    .selectOption({ label: "Education" });
  await creator.getByLabel("Skills needed").fill(skill);
  await creator
    .getByText("Optional collaboration details", { exact: true })
    .click();
  await creator.getByLabel("Tags", { exact: true }).fill("Campus life, Reuse");
  await creator.getByLabel("Work arrangement").selectOption("Remote");
  await creator.getByRole("button", { name: "Publish problem" }).click();
  await expect(creator.getByRole("heading", { name: title })).toBeVisible();
  const problemUrl = creator.url();

  const guestContext = await browser.newContext({ baseURL });
  const memberContext = await browser.newContext({ baseURL });
  try {
    const guest = await guestContext.newPage();
    await guest.goto("/explore");
    await guest
      .getByRole("navigation", { name: "Explore", exact: true })
      .getByRole("link", { name: "People" })
      .click();
    await guest.getByRole("textbox", { name: "Search people" }).fill(name);
    await guest.getByRole("button", { name: "Search people" }).click();
    await guest.getByRole("link", { name, exact: true }).click();
    await expect(
      guest.getByRole("heading", { name: "Published problems" }),
    ).toBeVisible();
    await expect(guest.getByRole("heading", { name: title })).toBeVisible();
    await guest.goto("/explore");
    await guest.getByText("More filters", { exact: true }).click();
    await guest.getByLabel("Required skill").fill(skill);
    await guest.getByLabel("Work arrangement").selectOption("Remote");
    await guest.getByRole("button", { name: "Search", exact: true }).click();
    await expect(guest.getByRole("heading", { name: title })).toBeVisible();

    const member = await memberContext.newPage();
    await member.goto("/signup");
    await signUpAndPublishProfile(
      member,
      request,
      "Research Volunteer",
      skill.toLowerCase(),
    );
    await expect(member).not.toHaveURL(/onboarding/);
    await member.goto("/");
    const recommendations = member.getByRole("region", {
      name: "For your skills and interests",
    });
    await recommendations
      .getByRole("link", { name: title, exact: true })
      .click();
    await expect(member).toHaveURL(problemUrl);
    await member
      .getByRole("button", { name: "Like problem", exact: true })
      .click();
    await expect(
      member.getByRole("button", { name: "Unlike problem" }),
    ).toBeEnabled();
    await member
      .getByRole("button", { name: "Save problem", exact: true })
      .click();
    await expect(
      member.getByRole("button", { name: "Remove from saved" }),
    ).toBeEnabled();
    await member.goto("/profile");
    await member.getByRole("link", { name: "Saved problems" }).click();
    await member.getByRole("link", { name: title, exact: true }).click();
    const discussion = member.getByRole("region", {
      name: "Comments",
      exact: true,
    });
    const question = "Would a map of public tool libraries help?";
    await discussion.getByLabel("Add a comment").fill(question);
    await discussion.getByRole("button", { name: "Post comment" }).click();
    await expect(discussion.getByText(question, { exact: true })).toBeVisible();
    await guest.goto(problemUrl);
    await expect(guest.getByText(question, { exact: true })).toBeVisible();
    await expect(
      guest.getByRole("button", { name: "Delete comment" }),
    ).toHaveCount(0);
    await guest.goto("/saved");
    await expect(guest).toHaveURL(/\/login\?next=%2Fsaved/);
    await creator.goto("/saved");
    await expect(
      creator.getByRole("heading", { name: "No saved problems yet" }),
    ).toBeVisible();
    await creator.goto("/activity");
    const updates = creator.getByRole("region", { name: "On your posts" });
    await expect(
      updates.getByText("Someone liked", { exact: false }),
    ).toBeVisible();
    await expect(
      updates.getByText("Someone commented on", { exact: false }),
    ).toBeVisible();
    await creator.goto(problemUrl);
    const report = creator.locator(".comment-report");
    await report.locator("summary").click();
    await report.getByLabel("Report reason").selectOption("other");
    await report.getByRole("button", { name: "Report comment" }).click();
    await expect(report.getByRole("status")).toHaveText(
      "Report sent for review.",
    );
    await discussion.getByRole("button", { name: "Delete comment" }).click();
    await expect(discussion.getByText(question, { exact: true })).toHaveCount(
      0,
    );
    await member
      .getByRole("button", { name: "Unlike problem", exact: true })
      .click();
    await expect(
      member.getByRole("button", { name: "Like problem" }),
    ).toBeEnabled();
    await member.goto("/saved");
    await member.getByRole("button", { name: "Remove from saved" }).click();
    await expect(
      member.getByRole("heading", { name: "No saved problems yet" }),
    ).toBeVisible();
  } finally {
    await Promise.all([guestContext.close(), memberContext.close()]);
  }
});

test("appearance persists and an installed app offers a private offline fallback", async ({
  page,
  context,
  request,
}) => {
  await page.goto("/");
  await page.getByLabel("Appearance").selectOption("dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByLabel("Appearance")).toHaveValue("dark");
  const response = await request.get("/manifest.webmanifest");
  expect(response.ok()).toBe(true);
  const manifest = await response.json();
  expect(manifest.display).toBe("standalone");
  for (const icon of manifest.icons)
    expect((await request.get(icon.src)).ok()).toBe(true);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.goto("/privacy");
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true);
  await context.setOffline(true);
  await page.goto("/activity");
  await expect(
    page.getByRole("heading", { name: "You’re offline" }),
  ).toBeVisible();
  await context.setOffline(false);
  await page.getByRole("link", { name: "Try again" }).click();
  await expect(
    page.getByRole("heading", { name: "Activity", exact: true }),
  ).toBeVisible();
});

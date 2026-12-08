import { randomUUID } from "node:crypto";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { mailpitUrl, signUpAndPublishProfile } from "./account-fixtures";

test.use({ trace: "off" });

test("publish, discover, connect, share, report, and archive a live problem", async ({
  page: owner,
  browser,
  request,
  baseURL,
}) => {
  test.skip(
    !mailpitUrl,
    "Use a local Supabase stack and Mailpit for live problem tests.",
  );
  test.setTimeout(90_000);

  const readiness = await request.get("/health");
  expect(readiness.status()).toBe(200);
  expect(await readiness.json()).toEqual({ status: "ready" });

  const key = randomUUID().slice(0, 8);
  const title = `Build a neighborhood accessibility map ${key}`;
  const contact = `selected-${key}@example.com`;
  await owner.goto("/signup?next=%2Fcreate");
  const image = path.resolve("public/icons/playground-192.png");
  await signUpAndPublishProfile(
    owner,
    request,
    "Neighborhood Organizer",
    "",
    image,
  );
  await expect(
    owner.getByRole("heading", { name: "Post a problem" }),
  ).toBeVisible();
  await owner
    .getByLabel("Problem title / idea title", { exact: true })
    .fill(title);
  await owner
    .getByLabel("Description", { exact: true })
    .fill("Help neighbors record step-free entrances and accessible services.");
  await owner
    .getByLabel("Category", { exact: true })
    .selectOption({ label: "Accessibility" });
  await owner.getByLabel("Skills needed").fill(`Surveying ${key}, Design`);
  await owner
    .getByText("Optional collaboration details", { exact: true })
    .click();
  await owner.getByLabel("Cover image (optional)").setInputFiles(image);
  await owner.getByRole("button", { name: "Preview problem" }).click();
  await expect(
    owner.getByRole("heading", { name: title, exact: true }),
  ).toBeVisible();
  await owner.getByRole("button", { name: "Publish problem" }).click();
  await expect(
    owner.getByRole("link", { name: "Manage problem" }),
  ).toBeVisible();
  const problemUrl = owner.url();
  const cover = owner.getByRole("img", { name: `Cover image for ${title}` });
  await expect(cover).toBeVisible();
  const coverPath = await cover.getAttribute("src");
  expect(coverPath).toMatch(/^\/media\/covers\//);
  expect((await request.get(coverPath!)).headers()["content-type"]).toBe(
    "image/webp",
  );
  const avatar = owner.locator("header .avatar img");
  await expect(avatar).toBeVisible();
  expect(
    (await request.get((await avatar.getAttribute("src"))!)).status(),
  ).toBe(200);
  expect(new URL(problemUrl).pathname).toMatch(/^\/problems\/[\da-f-]{36}$/);

  const builderContext = await browser.newContext({ baseURL });
  const guestContext = await browser.newContext({ baseURL });
  try {
    const builder = await builderContext.newPage();
    const guest = await guestContext.newPage();
    await guest.goto("/explore");
    await guest
      .getByRole("textbox", { name: "Search by problem or skill" })
      .fill(`Surveying ${key}`);
    await guest
      .getByLabel("Category", { exact: true })
      .selectOption("accessibility");
    await guest.getByRole("button", { name: "Search", exact: true }).click();
    await expect(
      guest.getByRole("heading", { name: title, exact: true }),
    ).toBeVisible();
    await guest
      .getByRole("link", { name: `View problem: ${title}`, exact: true })
      .click();
    await expect(guest).toHaveURL(problemUrl);

    await builder.goto(problemUrl);
    await builder.getByRole("link", { name: "Log in to connect" }).click();
    await builder
      .getByRole("link", { name: "Join Playground", exact: true })
      .click();
    await signUpAndPublishProfile(builder, request, "Community Mapper");
    await expect(
      builder.getByRole("heading", { name: title, exact: true }),
    ).toBeVisible();
    await expect(builder).toHaveURL(problemUrl);
    await builder
      .getByLabel("Message", { exact: false })
      .fill("I can help test step-free routes.");
    await builder
      .getByRole("button", { name: "Send connection request" })
      .click();
    await expect(
      builder.getByText("Status: Pending", { exact: true }),
    ).toBeVisible();

    await owner.goto("/activity");
    const incoming = owner
      .getByRole("region", { name: "Incoming requests" })
      .getByRole("article")
      .filter({ hasText: title });
    await expect(
      incoming.getByText("I can help test step-free routes."),
    ).toBeVisible();
    await incoming.getByRole("button", { name: "Accept request" }).click();
    await expect(incoming.getByText("Accepted", { exact: true })).toBeVisible();
    await incoming.getByLabel("Contact type").selectOption("email");
    await incoming.getByLabel("Contact detail", { exact: true }).fill(contact);
    await incoming
      .getByRole("button", { name: "Share contact detail" })
      .click();
    await expect(incoming.getByText(contact, { exact: false })).toBeVisible();

    await builder.goto("/activity");
    await expect(builder.getByText(contact)).toBeVisible();
    await guest.goto("/activity");
    await expect(
      guest.getByRole("heading", { name: "Log in to see your activity" }),
    ).toBeVisible();
    await expect(guest.getByText(contact)).toHaveCount(0);

    await incoming.getByRole("button", { name: "Revoke Email" }).click();
    await expect(incoming.getByText(contact)).toHaveCount(0);
    await builder.reload();
    await expect(builder.getByText(contact)).toHaveCount(0);

    await builder.goto(problemUrl);
    const safety = builder.locator("details.safety-actions");
    await safety.getByText("Report or block").click();
    await safety.getByLabel("Report reason").selectOption("other");
    await safety
      .getByLabel("Details")
      .fill("Checking the report form with a local test account.");
    await safety.getByRole("button", { name: "Report problem" }).click();
    await expect(safety.getByRole("status")).toHaveText(
      "Report sent for review.",
    );

    await owner.goto(problemUrl + "/edit");
    const imageEditor = owner.getByRole("region", {
      name: "Cover image",
      exact: true,
    });
    await imageEditor.getByRole("button", { name: "Remove image" }).click();
    await expect(imageEditor.getByRole("img")).toHaveCount(0);
    expect((await request.get(coverPath!)).status()).toBe(404);
    await imageEditor.getByLabel("Choose cover image").setInputFiles(image);
    await imageEditor.getByRole("button", { name: "Upload image" }).click();
    await expect(imageEditor.getByRole("img")).toBeVisible();
    await owner
      .getByLabel("Problem title / idea title", { exact: true })
      .fill(title + " updated");
    await owner.getByRole("button", { name: "Save changes" }).click();
    await expect(
      owner.getByRole("heading", { name: title + " updated", exact: true }),
    ).toBeVisible();
    await owner.getByRole("link", { name: "Manage problem" }).click();
    await owner.getByRole("button", { name: "Close requests" }).click();
    await expect(
      owner.getByText("Requests closed", { exact: true }),
    ).toBeVisible();
    await owner.getByRole("button", { name: "Archive problem" }).click();
    await expect(owner.getByText("Archived", { exact: true })).toBeVisible();
    await guest.goto(problemUrl);
    expect((await request.get(coverPath!)).status()).toBe(404);
    await expect(
      guest.getByRole("heading", { name: "Page not found" }),
    ).toBeVisible();
  } finally {
    await Promise.all([builderContext.close(), guestContext.close()]);
  }
});

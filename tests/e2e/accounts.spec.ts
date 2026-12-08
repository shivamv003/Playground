import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import {
  fillCredentials,
  mailpitUrl,
  openAccountEmail,
} from "./account-fixtures";

const problemPath = "/problems/campus-food-waste";
test.use({ trace: "off" });

test.describe("Supabase accounts", () => {
  test.skip(
    !mailpitUrl,
    "Set PLAYWRIGHT_MAILPIT_URL to a local Mailpit inbox.",
  );
  test("a guest confirms email, saves a public profile, and returns to the same problem", async ({
    page,
    browser,
    request,
  }) => {
    const unique = randomUUID().slice(0, 8);
    const email = `builder-${unique}@example.com`;
    const password = `Test-login-${randomUUID()}`;
    const newPassword = `Test-reset-${randomUUID()}`;
    const username = `builder_${unique}`;

    await page.goto(problemPath);
    await page
      .getByRole("link", { name: "Create a profile", exact: true })
      .click();
    await fillCredentials(page, email, password);
    await page.getByRole("button", { name: "Create an account" }).click();
    await expect(page.getByRole("status")).toHaveText(/Check your inbox/);

    await page.getByRole("link", { name: "Log in", exact: true }).click();
    await fillCredentials(page, email, password);
    await page.getByRole("button", { name: "Log in", exact: true }).click();
    await expect(page.getByRole("main").getByRole("alert")).toHaveText(
      /Confirm your email/,
    );

    // The confirmation must work even in a browser without the signup cookies.
    const freshContext = await browser.newContext();
    try {
      const builder = await freshContext.newPage();
      await builder.goto(new URL(problemPath, page.url()).href);
      await openAccountEmail(
        request,
        builder,
        email,
        "Confirm your Playground account",
      );
      await builder
        .getByRole("button", { name: "Confirm email", exact: true })
        .click();
      await expect(
        builder.getByRole("heading", { name: "Set up your profile" }),
      ).toBeVisible();
      await builder.getByLabel("Display name").fill("Avery Builder");
      await builder.getByLabel("Username").fill(username.toUpperCase());
      await builder.getByLabel("Skills").fill("React, Research, react");
      await builder.getByLabel("Interests").fill("Education");
      await builder.getByRole("button", { name: "Save profile" }).click();
      await expect(
        builder.getByRole("heading", {
          name: "Give campus leftovers a second life",
        }),
      ).toBeVisible();
      expect(new URL(builder.url()).pathname).toBe(problemPath);

      await builder.reload();
      const cookies = await freshContext.cookies();
      expect(
        cookies.some(
          ({ name, httpOnly }) => name.startsWith("pg-session") && httpOnly,
        ),
      ).toBe(true);
      await builder
        .getByRole("link", { name: "Your profile", exact: true })
        .click();
      await expect(
        builder.getByRole("heading", { name: "Avery Builder" }),
      ).toBeVisible();
      await expect(builder.getByText("React", { exact: true })).toHaveCount(1);
      await builder.getByRole("link", { name: "Edit profile" }).click();
      await builder
        .getByLabel("Headline")
        .fill("Learning by building with others");
      await builder.getByRole("button", { name: "Save profile" }).click();
      await expect(
        builder.getByText(/Learning by building with others/),
      ).toBeVisible();

      await page.goto(`/people/${username}`);
      await expect(
        page.getByRole("heading", { name: "Avery Builder" }),
      ).toBeVisible();
      await expect(page.getByText(email, { exact: true })).toHaveCount(0);
      await builder.getByRole("button", { name: "Log out" }).click();
      await expect(
        builder.getByRole("link", { name: "Join Playground", exact: true }),
      ).toBeVisible();
      await builder.goto(new URL("/profile/edit", page.url()).href);
      await expect(
        builder.getByRole("heading", { name: "Welcome back" }),
      ).toBeVisible();
      await builder
        .getByRole("link", { name: "Forgot your password?" })
        .click();
      await expect(
        builder.getByRole("heading", {
          name: "Reset your password",
          exact: true,
        }),
      ).toBeVisible();
      await builder.getByLabel("Email", { exact: true }).fill(email);
      await builder.getByRole("button", { name: "Send reset link" }).click();
      await expect(builder.getByRole("status")).toHaveText(
        /If an account exists/,
      );
      await openAccountEmail(
        request,
        builder,
        email,
        "Reset your Playground password",
      );
      await builder
        .getByLabel("New password", { exact: true })
        .fill(newPassword);
      await builder.getByLabel("Confirm new password").fill(newPassword);
      await builder.getByRole("button", { name: "Update password" }).click();
      await expect(builder.getByRole("status")).toHaveText(/Password updated/);

      await fillCredentials(builder, email, password);
      await builder
        .getByRole("button", { name: "Log in", exact: true })
        .click();
      await expect(builder.getByRole("main").getByRole("alert")).toHaveText(
        /couldn’t log you in/,
      );
      await fillCredentials(builder, email, newPassword);
      await builder
        .getByRole("button", { name: "Log in", exact: true })
        .click();
      await expect(
        builder.getByRole("heading", { name: "Edit your profile" }),
      ).toBeVisible();
    } finally {
      await freshContext.close();
    }
  });
});

test("sign-up only carries approved return paths", async ({ page }) => {
  for (const [destination, expected] of [
    ["//example.com", "/"],
    ["/auth/callback", "/"],
    ["/explore?q=design", "/explore?q=design"],
  ]) {
    await page.goto(`/signup?next=${encodeURIComponent(destination)}`);
    await expect(
      page.getByRole("heading", { name: "Join Playground" }),
    ).toBeVisible();
    const destinations = page.locator('input[name="next"]');
    await expect(destinations.first()).toBeAttached();
    for (const field of await destinations.all())
      await expect(field).toHaveValue(expected);
  }
});

test("Google sign-in hands the return destination to Supabase using PKCE", async ({
  page,
}) => {
  test.skip(
    process.env.PLAYGROUND_GOOGLE_SIGN_IN !== "true" ||
      !process.env.PLAYWRIGHT_MAILPIT_URL,
    "Requires the local Auth integration with Google sign-in enabled.",
  );
  await page.route("**/auth/v1/authorize?*", (route) =>
    route.fulfill({ body: "OAuth handoff", contentType: "text/plain" }),
  );
  await page.goto("/login?next=%2Fsaved");
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(page).toHaveURL(/\/auth\/v1\/authorize\?/);
  const params = new URL(page.url()).searchParams;
  expect(params.get("provider")).toBe("google");
  expect(params.get("code_challenge_method")?.toLowerCase()).toBe("s256");
  expect(params.get("code_challenge")).toBeTruthy();
  const callback = new URL(params.get("redirect_to")!);
  expect(callback.pathname).toBe("/auth/callback");
  expect(callback.searchParams.get("next")).toBe("/saved");
});

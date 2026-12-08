import { expect, test } from "@playwright/test";
import { safeReturnPath } from "../../src/features/auth/return-path";
import { profileSchema } from "../../src/features/profiles/profile-validation";
import {
  blankProblem,
  publishProblemSchema,
} from "../../src/features/problems/problem-validation";

test("profile and publishing validation preserve public field boundaries", () => {
  const fields = {
    username: "Builder_1",
    display_name: "A Builder",
    bio: "",
    headline: "",
    skills: "Design, design, C++",
    interests: "",
    portfolio_url: "https://example.org/work",
  };
  const profile = profileSchema.parse(fields);
  expect(profile.skills).toEqual(["Design", "C++"]);
  expect(profile.username).toBe("builder_1");
  for (const url of [
    "http://example.org",
    "https://person:password@example.org",
    "data:text/plain,hello",
  ])
    expect(
      profileSchema.safeParse({ ...fields, portfolio_url: url }).success,
    ).toBe(false);
  const post = {
    ...blankProblem,
    title: "Make campus maps accessible",
    description: "Help students find step-free routes to classrooms.",
    category_id: "45c6072b-3550-4e34-a8b7-d1296fb0e81d",
  };
  expect(publishProblemSchema.safeParse(post).success).toBe(true);
  expect(
    publishProblemSchema.safeParse({ ...post, category_id: "Education" })
      .success,
  ).toBe(false);
  expect(safeReturnPath("/saved")).toBe("/saved");
  expect(safeReturnPath("/people?q=design")).toBe("/people?q=design");
  expect(safeReturnPath("//example.org")).toBe("/");
});

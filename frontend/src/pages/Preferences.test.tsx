import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Preferences from "./Preferences";

// ---- mock navigate ----
const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual: any = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// ---- helper: mock fetch for /catalog/values and /catalog/preferences ----
function mockFetchOk({
  values = [],
  prefs = [],
}: {
  values?: any[];
  prefs?: any[];
}) {
  global.fetch = vi.fn((url: any) => {
    const u = String(url);

    if (u.includes("/catalog/values")) {
      return Promise.resolve({ ok: true, json: () => Promise.resolve(values) } as any);
    }
    if (u.includes("/catalog/preferences")) {
      return Promise.resolve({ ok: true, json: () => Promise.resolve(prefs) } as any);
    }

    // default
    return Promise.resolve({ ok: false, status: 404, text: () => Promise.resolve("Not found") } as any);
  }) as any;
}

function mockFetchFailValues() {
  global.fetch = vi.fn((url: any) => {
    const u = String(url);
    if (u.includes("/catalog/values")) {
      return Promise.resolve({ ok: false, status: 500, text: () => Promise.resolve("boom") } as any);
    }
    return Promise.resolve({ ok: true, json: () => Promise.resolve([]) } as any);
  }) as any;
}

beforeEach(() => {
  vi.restoreAllMocks();
  mockNavigate.mockReset();
});

it("loads values and renders chips", async () => {
  mockFetchOk({
    values: [
      { slug: "kindness", label: "Kindness" },
      { slug: "family_minded", label: "Family-minded" },
    ],
  });

  render(
    <MemoryRouter>
      <Preferences />
    </MemoryRouter>
  );

  // wait for chips to appear
  expect(await screen.findByRole("button", { name: "Kindness" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Family-minded" })).toBeInTheDocument();
});

it("selecting one core value does not select all", async () => {
  mockFetchOk({
    values: [
      { slug: "kindness", label: "Kindness" },
      { slug: "family_minded", label: "Family-minded" },
    ],
  });

  render(
    <MemoryRouter>
      <Preferences />
    </MemoryRouter>
  );

  const kindness = await screen.findByRole("button", { name: "Kindness" });
  const family = screen.getByRole("button", { name: "Family-minded" });

  await userEvent.click(kindness);

  // selected chip should have selected class
  expect(kindness.className).toContain("bg-neutral-900");
  // other chip should NOT become selected
  expect(family.className).not.toContain("bg-neutral-900");
});

it("caps selections at 5", async () => {
  mockFetchOk({
    values: [
      { slug: "v1", label: "V1" },
      { slug: "v2", label: "V2" },
      { slug: "v3", label: "V3" },
      { slug: "v4", label: "V4" },
      { slug: "v5", label: "V5" },
      { slug: "v6", label: "V6" },
    ],
  });

  render(
    <MemoryRouter>
      <Preferences />
    </MemoryRouter>
  );

  // click 6 buttons
  for (const name of ["V1", "V2", "V3", "V4", "V5", "V6"]) {
    await userEvent.click(await screen.findByRole("button", { name }));
  }

  // first five should be selected, sixth should not
  for (const name of ["V1", "V2", "V3", "V4", "V5"]) {
    expect(screen.getByRole("button", { name }).className).toContain("bg-neutral-900");
  }
  expect(screen.getByRole("button", { name: "V6" }).className).not.toContain("bg-neutral-900");
});

it("shows error when /catalog/values fails", async () => {
  mockFetchFailValues();

  render(
    <MemoryRouter>
      <Preferences />
    </MemoryRouter>
  );

  // You render error message like "GET /catalog/values failed (500)" or similar
  expect(await screen.findByText(/failed/i)).toBeInTheDocument();
});


import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ThemeProvider, ThemeToggle } from "@/components/theme-toggle";

afterEach(() => {
  window.localStorage.clear();
  document.documentElement.classList.remove("dark");
});

describe("Theme toggle", () => {
  it("switches themes and restores the saved selection", async () => {
    const renderToggle = () =>
      render(
        <ThemeProvider>
          <ThemeToggle />
        </ThemeProvider>,
      );

    const { unmount } = renderToggle();
    const darkModeButton = await screen.findByRole("button", { name: "Switch to dark mode" });
    expect(darkModeButton).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(darkModeButton);

    await waitFor(() => {
      expect(document.documentElement).toHaveClass("dark");
      expect(window.localStorage.getItem("kitflow-theme")).toBe("dark");
      expect(screen.getByRole("button", { name: "Switch to light mode" })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    });

    unmount();
    renderToggle();
    await screen.findByRole("button", { name: "Switch to light mode" });
    expect(document.documentElement).toHaveClass("dark");
  });
});

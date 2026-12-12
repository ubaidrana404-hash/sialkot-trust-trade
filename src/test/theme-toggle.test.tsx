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
    const lightModeButton = await screen.findByRole("button", { name: "Switch to light mode" });
    expect(lightModeButton).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(lightModeButton);

    await waitFor(() => {
      expect(document.documentElement).not.toHaveClass("dark");
      expect(window.localStorage.getItem("kitflow-theme")).toBe("light");
      expect(screen.getByRole("button", { name: "Switch to dark mode" })).toHaveAttribute(
        "aria-pressed",
        "false",
      );
    });

    unmount();
    renderToggle();
    await screen.findByRole("button", { name: "Switch to dark mode" });
    expect(document.documentElement).not.toHaveClass("dark");
  });
});

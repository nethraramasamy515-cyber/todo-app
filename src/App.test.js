import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import App from "./App";

const input = () => screen.getByTestId("todo-input");
const add = (text) => {
  fireEvent.change(input(), { target: { value: text } });
  fireEvent.click(screen.getByText("Add"));
};

beforeEach(() => {
  localStorage.clear();
});

test("renders todo app", () => {
  render(<App />);
  expect(screen.getByText(/To-Do List/i)).toBeInTheDocument();
});

test("adds a task", () => {
  render(<App />);

  add("Buy milk");

  expect(screen.getByText("Buy milk")).toBeInTheDocument();
  expect(screen.getByText("1 task left")).toBeInTheDocument();
});

test("toggles a task as completed", () => {
  render(<App />);

  add("Study React");

  fireEvent.click(screen.getByLabelText("Toggle Study React"));

  expect(screen.getByText("Study React").closest("li")).toHaveClass("completed");
  expect(screen.getByText("0 tasks left")).toBeInTheDocument();
});

test("deletes a task", async () => {
  render(<App />);

  add("Delete me");
  fireEvent.click(screen.getByLabelText("Delete Delete me"));

  await waitFor(() =>
    expect(screen.queryByText("Delete me")).not.toBeInTheDocument()
  );
});

test("filters completed tasks", () => {
  render(<App />);

  add("Task one");
  add("Task two");

  fireEvent.click(screen.getByLabelText("Toggle Task one"));
  fireEvent.click(screen.getByText("Completed"));

  expect(screen.getByText("Task one")).toBeInTheDocument();
  expect(screen.queryByText("Task two")).not.toBeInTheDocument();
});

test("clears completed tasks", () => {
  render(<App />);

  add("Finish this");
  fireEvent.click(screen.getByLabelText("Toggle Finish this"));
  fireEvent.click(screen.getByText("Clear completed"));

  expect(screen.queryByText("Finish this")).not.toBeInTheDocument();
});

test("edits a task", () => {
  render(<App />);

  add("Old name");
  fireEvent.click(screen.getByLabelText("Edit Old name"));

  const editInput = screen.getByLabelText("Edit task");
  fireEvent.change(editInput, { target: { value: "New name" } });
  fireEvent.keyDown(editInput, { key: "Enter" });

  expect(screen.getByText("New name")).toBeInTheDocument();
  expect(screen.queryByText("Old name")).not.toBeInTheDocument();
});

test("cycles task priority", () => {
  render(<App />);

  add("Important thing");
  const badge = screen.getByText("medium");
  fireEvent.click(badge);

  expect(screen.getByText("high")).toBeInTheDocument();
});

test("shows progress percentage", () => {
  render(<App />);

  add("Task A");
  add("Task B");

  fireEvent.click(screen.getByLabelText("Toggle Task A"));

  expect(screen.getByText("1/2 done (50%)")).toBeInTheDocument();
});

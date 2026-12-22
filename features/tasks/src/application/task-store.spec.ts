import { describe, expect, it, vi } from "vitest";
import { selectTasks, type Task } from "../domain/task";
import type { TaskRepository } from "./task-repository";
import { createTaskStore } from "./task-store";

function setup() {
  const rows = new Map<string, Task>();
  const repository = {
    list: vi.fn(async () => [...rows.values()]),
    save: vi.fn(async (task: Task) => {
      rows.set(task.id, task);
    }),
    remove: vi.fn(async (id: string) => {
      rows.delete(id);
    }),
  } satisfies TaskRepository;
  const store = createTaskStore(repository, {
    newId: () => "test-id",
    now: () => 123,
  });
  return { store, repository, rows };
}
const draft = { title: "   کار من   ", details: "", priority: "high" } as const;

describe("task application", () => {
  it("loads once across concurrent consumers; allows retry on read failure", async () => {
    const { store, repository } = setup();
    repository.list.mockRejectedValueOnce(new Error("read failed"));
    const first = store.getState().load();
    expect(store.getState().load()).toBe(first);
    await first;
    expect(store.getState().status).toBe("error");
    await store.getState().load();
    expect(store.getState().status).toBe("ready");
    expect(repository.list).toHaveBeenCalledTimes(2);
  });

  it("creates, updates, filters and removes a task through the repository port", async () => {
    const { store, rows } = setup();
    const actions = store.getState();
    await actions.load();
    const task = await actions.save(draft);
    expect(task).toMatchObject({
      id: "test-id",
      title: "کار من",
      done: false,
      createdAt: 123,
    });
    await actions.toggle(task.id);
    await actions.save({ ...draft, title: "ویرایش" }, task.id);
    expect(selectTasks(store.getState().items, "done")).toEqual([
      expect.objectContaining({
        id: task.id,
        title: "ویرایش",
        done: true,
        createdAt: 123,
      }),
    ]);
    expect(selectTasks(store.getState().items, "open")).toEqual([]);
    await actions.remove(task.id);
    expect(rows.size).toBe(0);
    expect(store.getState().items).toEqual([]);
  });

  it("rejects invalid drafts and does not publish a failed write", async () => {
    const { store, repository } = setup();
    const { load, save } = store.getState();
    await load();
    await expect(save({ ...draft, title: "   " })).rejects.toThrow();
    expect(repository.save).not.toHaveBeenCalled();
    repository.save.mockRejectedValueOnce(new Error("disk full"));
    await expect(save(draft)).rejects.toThrow("disk full");
    expect(store.getState().items).toEqual([]);
  });
});

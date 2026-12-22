import { describe, expect, it, vi } from "vitest";
import type { Appointment } from "../domain/appointment";
import type { AppointmentRepository } from "./appointment-repository";
import { createAppointmentStore } from "./appointment-store";

const draft = {
  title: " قرار ",
  date: "2026-12-22",
  time: "09:30",
  category: "work",
  message: " پیگیری ",
  details: "",
} as const;
function setup() {
  const repository = {
    list: vi.fn(async (): Promise<Appointment[]> => []),
    save: vi.fn(async (_value: Appointment) => undefined),
    remove: vi.fn(async (_id: string) => undefined),
  } satisfies AppointmentRepository;
  const store = createAppointmentStore(repository, () => "test-id");
  return { store, repository };
}

describe("appointment application", () => {
  it("writes before publishing, keeps the same edit ID and removes a record", async () => {
    const { store, repository } = setup();
    const { load, save, remove } = store.getState();
    await load();
    const item = await save(draft);
    expect(repository.save).toHaveBeenCalledWith({
      ...draft,
      id: "test-id",
      title: "قرار",
      message: "پیگیری",
    });
    await save({ ...draft, date: "2026-12-23" }, item.id);
    expect(store.getState().items).toEqual([
      expect.objectContaining({ id: item.id, date: "2026-12-23" }),
    ]);
    await remove(item.id);
    expect(repository.remove).toHaveBeenCalledWith(item.id);
    expect(store.getState().items).toEqual([]);
  });

  it("rejects invalid dates, invalid times and edits to nonexistent IDs", async () => {
    const { store, repository } = setup();
    await store.getState().load();
    const { save } = store.getState();
    await expect(save({ ...draft, date: "2026-02-30" })).rejects.toThrow();
    await expect(save({ ...draft, time: "24:15" })).rejects.toThrow();
    await expect(save(draft, "missing")).rejects.toThrow();
    expect(repository.save).not.toHaveBeenCalled();
  });

  it("retains a record when deletion fails", async () => {
    const { store, repository } = setup();
    const { load, save, remove } = store.getState();
    await load();
    const item = await save(draft);
    repository.remove.mockRejectedValueOnce(new Error("delete failed"));
    await expect(remove(item.id)).rejects.toThrow("delete failed");
    expect(store.getState().items).toEqual([item]);
  });
});

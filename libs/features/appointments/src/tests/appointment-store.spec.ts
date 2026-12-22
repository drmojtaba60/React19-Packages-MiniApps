import { describe, expect, it, vi } from "vitest";
import type { Appointment } from "../types/appointment";
import type { AppointmentsApi } from "../api/appointments-api";
import { createAppointmentsService } from "../services/appointments-service";
import { createAppointmentStore } from "../stores/appointment-store";

const draft = {
  title: " قرار ",
  date: "2026-12-22",
  time: "09:30",
  category: "work",
  message: " پیگیری ",
  details: "",
} as const;
function setup() {
  const api = {
    list: vi.fn(async (): Promise<Appointment[]> => []),
    save: vi.fn(async (_value: Appointment) => undefined),
    remove: vi.fn(async (_id: string) => undefined),
  } satisfies AppointmentsApi;
  const store = createAppointmentStore(
    createAppointmentsService(api, () => "test-id"),
  );
  return { store, api };
}

describe("appointment application", () => {
  it("writes before publishing, keeps the same edit ID and removes a record", async () => {
    const { store, api } = setup();
    const { load, save, remove } = store.getState();
    await load();
    const item = await save(draft);
    expect(api.save).toHaveBeenCalledWith({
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
    expect(api.remove).toHaveBeenCalledWith(item.id);
    expect(store.getState().items).toEqual([]);
  });

  it("rejects invalid dates, invalid times and edits to nonexistent IDs", async () => {
    const { store, api } = setup();
    await store.getState().load();
    const { save } = store.getState();
    await expect(save({ ...draft, date: "2026-02-30" })).rejects.toThrow();
    await expect(save({ ...draft, time: "24:15" })).rejects.toThrow();
    await expect(save(draft, "missing")).rejects.toThrow();
    expect(api.save).not.toHaveBeenCalled();
  });

  it("retains a record when deletion fails", async () => {
    const { store, api } = setup();
    const { load, save, remove } = store.getState();
    await load();
    const item = await save(draft);
    api.remove.mockRejectedValueOnce(new Error("delete failed"));
    await expect(remove(item.id)).rejects.toThrow("delete failed");
    expect(store.getState().items).toEqual([item]);
  });
});

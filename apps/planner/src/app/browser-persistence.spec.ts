import "fake-indexeddb/auto";
import { deleteDB, openDB } from "idb";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createBrowserStorage,
  type BrowserStorage,
} from "@roozban/browser-storage";
import {
  createIndexedDbAppointmentRepository,
  type Appointment,
} from "@roozban/appointments";
import { createIndexedDbTaskRepository } from "@roozban/tasks";

const appointment: Appointment = {
  id: "old",
  title: "نمونه",
  date: "2026-12-22",
  time: "10:00",
  category: "work",
  message: "",
  details: "",
};
const task = {
  id: "old",
  title: "تسک",
  details: "",
  done: true,
  priority: "normal",
  createdAt: 123,
} as const;
const dbName = "roozban-compatibility-test";
const connections: BrowserStorage[] = [];
function connect() {
  const storage = createBrowserStorage(dbName);
  connections.push(storage);
  return storage;
}

afterEach(async () => {
  await Promise.all(
    connections.splice(0).map((connection) => connection.close()),
  );
  await deleteDB(dbName);
});

describe("IndexedDB adapter integration", () => {
  it("reopens the v1 schema and preserves old records and the existing demo marker", async () => {
    const legacy = await openDB(dbName, 1, {
      upgrade(database) {
        database.createObjectStore("appointments", { keyPath: "id" });
        database.createObjectStore("tasks", { keyPath: "id" });
        database.createObjectStore("meta");
      },
    });
    await legacy.put("appointments", appointment);
    await legacy.put("tasks", task);
    await legacy.put("meta", true, "initialized");
    legacy.close();
    const storage = connect();
    const appointmentRepository = createIndexedDbAppointmentRepository(
      storage,
      () => [{ ...appointment, id: "demo" }],
    );
    const taskRepository = createIndexedDbTaskRepository(storage);
    expect(await appointmentRepository.list()).toEqual([appointment]);
    expect(await taskRepository.list()).toEqual([task]);
    await appointmentRepository.remove(appointment.id);
    await taskRepository.save({ ...task, done: false });
    await storage.close();
    expect(await appointmentRepository.list()).toEqual([]);
    expect(await taskRepository.list()).toEqual([{ ...task, done: false }]);
  });

  it("seeds once across separate connections and never recreates deleted fixtures", async () => {
    const fixtures = vi.fn(() => [appointment]);
    const first = createIndexedDbAppointmentRepository(connect(), fixtures);
    const second = createIndexedDbAppointmentRepository(connect(), fixtures);
    expect(await Promise.all([first.list(), second.list()])).toEqual([
      [appointment],
      [appointment],
    ]);
    await first.remove(appointment.id);
    expect(await second.list()).toEqual([]);
  });
});

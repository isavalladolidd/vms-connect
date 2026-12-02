// Regla de negocio: asignación de técnico por zona con balanceo de carga.
import { pickTechnician } from "../../src/services/assignment.js";

const techs = [
  { id: "tech-01", zoneIds: ["zone-costa", "zone-valles"] },
  { id: "tech-02", zoneIds: ["zone-valles"] },
  { id: "tech-03", zoneIds: ["zone-costa", "zone-sierra"] },
];

describe("pickTechnician", () => {
  test("elige al técnico de la zona con menos tickets abiertos", () => {
    const load = new Map([["tech-01", 2], ["tech-03", 1]]);
    expect(pickTechnician(techs, "zone-costa", load).id).toBe("tech-03");
  });

  test("en empate gana el primero de la lista", () => {
    expect(pickTechnician(techs, "zone-costa", new Map()).id).toBe("tech-01");
  });

  test("si la zona no tiene técnicos usa a todos como respaldo", () => {
    const load = new Map([["tech-01", 1], ["tech-02", 0], ["tech-03", 3]]);
    expect(pickTechnician(techs, "zone-inexistente", load).id).toBe("tech-02");
  });

  test("sin técnicos registrados regresa null", () => {
    expect(pickTechnician([], "zone-costa")).toBeNull();
  });
});

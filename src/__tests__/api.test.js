import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, borrarToken, guardarToken, mensajeDeError, obtenerToken } from "../services/api";

// En lugar de llamar a una API real, se reemplaza el adaptador de axios:
// las peticiones pasan por los interceptores y responden lo que indique cada prueba.
let adaptadorOriginal;
let peticiones;

function responderCon(status, data = {}) {
  api.defaults.adapter = async (config) => {
    peticiones.push(config);
    const respuesta = { data, status, statusText: "", headers: {}, config };
    if (status >= 400) {
      const error = new Error(`Request failed with status code ${status}`);
      error.config = config;
      error.response = respuesta;
      error.isAxiosError = true;
      throw error;
    }
    return respuesta;
  };
}

beforeEach(() => {
  adaptadorOriginal = api.defaults.adapter;
  peticiones = [];
  localStorage.clear();
  Object.defineProperty(window, "location", { value: { assign: vi.fn() }, writable: true });
});

afterEach(() => {
  api.defaults.adapter = adaptadorOriginal;
});

describe("api: token", () => {
  it("guarda, lee y borra el token en localStorage", () => {
    expect(obtenerToken()).toBeNull();
    guardarToken("abc.def.ghi");
    expect(obtenerToken()).toBe("abc.def.ghi");
    borrarToken();
    expect(obtenerToken()).toBeNull();
  });

  it("apunta a la versión v1 de la API", () => {
    expect(api.defaults.baseURL).toMatch(/\/api\/v1$/);
  });
});

describe("api: interceptor de petición", () => {
  it("envía el token como Bearer cuando hay sesión", async () => {
    guardarToken("mi-token");
    responderCon(200, { ok: true });

    await api.get("/products");

    expect(peticiones[0].headers.Authorization).toBe("Bearer mi-token");
  });

  it("no envía Authorization cuando no hay token", async () => {
    responderCon(200, { ok: true });

    await api.get("/products");

    expect(peticiones[0].headers.Authorization).toBeUndefined();
  });
});

describe("api: interceptor de respuesta", () => {
  it("ante un 401 con sesión cierra la sesión y redirige al login", async () => {
    guardarToken("vencido");
    localStorage.setItem("florae_sesion", JSON.stringify({ id: 1 }));
    responderCon(401, { mensaje: "Token inválido" });

    await expect(api.get("/users")).rejects.toBeTruthy();

    expect(obtenerToken()).toBeNull();
    expect(localStorage.getItem("florae_sesion")).toBeNull();
    expect(window.location.assign).toHaveBeenCalledWith("/login");
  });

  it("un 401 sin token (credenciales incorrectas) no redirige", async () => {
    responderCon(401, { mensaje: "Correo o contraseña incorrectos" });

    await expect(api.post("/auth/login", {})).rejects.toBeTruthy();

    expect(window.location.assign).not.toHaveBeenCalled();
  });

  it("otros errores (403) no cierran la sesión", async () => {
    guardarToken("valido");
    responderCon(403, { mensaje: "Sin permisos" });

    await expect(api.get("/users")).rejects.toBeTruthy();

    expect(obtenerToken()).toBe("valido");
    expect(window.location.assign).not.toHaveBeenCalled();
  });
});

describe("mensajeDeError", () => {
  it("avisa cuando no hay conexión con el servidor", () => {
    expect(mensajeDeError(new Error("Network Error"))).toBe("No se pudo conectar con el servidor");
  });

  it("une la lista de errores de validación", () => {
    const error = { response: { data: { errores: ["Nombre obligatorio", "Precio inválido"] } } };
    expect(mensajeDeError(error)).toBe("Nombre obligatorio. Precio inválido");
  });

  it("usa el mensaje que envía la API", () => {
    expect(mensajeDeError({ response: { data: { mensaje: "Producto no encontrado" } } })).toBe("Producto no encontrado");
  });

  it("usa un texto genérico si la respuesta no trae mensaje", () => {
    expect(mensajeDeError({ response: { data: {} } })).toBe("Ocurrió un error inesperado");
    expect(mensajeDeError({ response: {} })).toBe("Ocurrió un error inesperado");
  });
});
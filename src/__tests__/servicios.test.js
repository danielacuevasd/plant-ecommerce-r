import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// setupTests.js reemplaza productosService por un mock global; aquí se necesita el real
vi.unmock("../services/productosService");

import { api, obtenerToken } from "../services/api";
import { cerrarSesion, iniciarSesion, obtenerPerfil, registrarUsuario } from "../services/authService";
import { enviarMensaje, obtenerMensajes } from "../services/contactoService";
import {
  actualizarProducto,
  crearProducto,
  eliminarProducto,
  obtenerProductoPorId,
  obtenerProductos,
  obtenerProductosStockCritico
} from "../services/productosService";
import {
  actualizarUsuario,
  crearUsuario,
  eliminarUsuario,
  obtenerUsuarioPorId,
  obtenerUsuarios
} from "../services/usuariosService";

// Se espían los métodos de axios: se comprueba a qué ruta se llama y con qué datos
beforeEach(() => {
  localStorage.clear();
  vi.spyOn(api, "get");
  vi.spyOn(api, "post");
  vi.spyOn(api, "put");
  vi.spyOn(api, "delete");
});

afterEach(() => {
  vi.restoreAllMocks();
});

const errorHttp = (status) => ({ response: { status, data: {} } });

describe("authService", () => {
  it("iniciarSesion llama a /auth/login, guarda el token y devuelve el usuario", async () => {
    const usuario = { id: 1, nombre: "Ana", correo: "ana@duoc.cl", tipo: "Cliente" };
    api.post.mockResolvedValue({ data: { token: "jwt-123", usuario } });

    const resultado = await iniciarSesion("ana@duoc.cl", "clave");

    expect(api.post).toHaveBeenCalledWith("/auth/login", { correo: "ana@duoc.cl", contrasena: "clave" });
    expect(obtenerToken()).toBe("jwt-123");
    expect(resultado).toEqual(usuario);
  });

  it("iniciarSesion borra el token anterior antes de llamar a la API", async () => {
    localStorage.setItem("florae_token", "token-viejo");
    api.post.mockRejectedValue(errorHttp(401));

    await expect(iniciarSesion("a@b.cl", "mal")).rejects.toBeTruthy();

    expect(obtenerToken()).toBeNull();
  });

  it("registrarUsuario llama a /auth/register y deja la sesión iniciada", async () => {
    api.post.mockResolvedValue({ data: { token: "jwt-nuevo", usuario: { id: 9, tipo: "Cliente" } } });

    const usuario = await registrarUsuario({ nombre: "Luis" });

    expect(api.post).toHaveBeenCalledWith("/auth/register", { nombre: "Luis" });
    expect(obtenerToken()).toBe("jwt-nuevo");
    expect(usuario.id).toBe(9);
  });

  it("cerrarSesion elimina el token", () => {
    localStorage.setItem("florae_token", "jwt");
    cerrarSesion();
    expect(obtenerToken()).toBeNull();
  });

  it("obtenerPerfil consulta /auth/me", async () => {
    api.get.mockResolvedValue({ data: { id: 1 } });
    expect(await obtenerPerfil()).toEqual({ id: 1 });
    expect(api.get).toHaveBeenCalledWith("/auth/me");
  });
});

describe("productosService", () => {
  it("obtenerProductos pide el catálogo completo sin filtros", async () => {
    api.get.mockResolvedValue({ data: [{ id: 1 }] });

    expect(await obtenerProductos()).toEqual([{ id: 1 }]);
    expect(api.get).toHaveBeenCalledWith("/products", { params: undefined });
  });

  it("obtenerProductos envía la categoría como parámetro", async () => {
    api.get.mockResolvedValue({ data: [] });

    await obtenerProductos("interior");

    expect(api.get).toHaveBeenCalledWith("/products", { params: { categoria: "interior" } });
  });

  it("obtenerProductoPorId devuelve el producto", async () => {
    api.get.mockResolvedValue({ data: { id: 4, nombre: "Lavanda" } });

    expect(await obtenerProductoPorId(4)).toEqual({ id: 4, nombre: "Lavanda" });
    expect(api.get).toHaveBeenCalledWith("/products/4");
  });

  it("obtenerProductoPorId devuelve null si no existe (404) o el id es inválido (400)", async () => {
    api.get.mockRejectedValueOnce(errorHttp(404));
    expect(await obtenerProductoPorId(999)).toBeNull();

    api.get.mockRejectedValueOnce(errorHttp(400));
    expect(await obtenerProductoPorId("abc")).toBeNull();
  });

  it("obtenerProductoPorId propaga los demás errores", async () => {
    api.get.mockRejectedValue(errorHttp(500));
    await expect(obtenerProductoPorId(1)).rejects.toBeTruthy();
  });

  it("crearProducto, actualizarProducto y eliminarProducto usan el verbo y la ruta correctos", async () => {
    api.post.mockResolvedValue({ data: { id: 10 } });
    api.put.mockResolvedValue({ data: { id: 10, nombre: "Nuevo" } });
    api.delete.mockResolvedValue({});

    expect(await crearProducto({ nombre: "Nuevo" })).toEqual({ id: 10 });
    expect(api.post).toHaveBeenCalledWith("/products", { nombre: "Nuevo" });

    expect(await actualizarProducto(10, { nombre: "Nuevo" })).toEqual({ id: 10, nombre: "Nuevo" });
    expect(api.put).toHaveBeenCalledWith("/products/10", { nombre: "Nuevo" });

    expect(await eliminarProducto(10)).toBe(true);
    expect(api.delete).toHaveBeenCalledWith("/products/10");
  });

  it("obtenerProductosStockCritico devuelve solo los productos en o bajo su stock crítico", async () => {
    api.get.mockResolvedValue({
      data: [
        { id: 1, stock: 20, stockCritico: 5 },
        { id: 2, stock: 3, stockCritico: 5 },
        { id: 3, stock: 5, stockCritico: 5 }
      ]
    });

    const criticos = await obtenerProductosStockCritico();

    expect(criticos.map((p) => p.id)).toEqual([2, 3]);
  });
});

describe("contactoService", () => {
  it("enviarMensaje hace POST a /contact", async () => {
    api.post.mockResolvedValue({ data: { id: 1 } });

    expect(await enviarMensaje({ nombre: "Ana", comentario: "Hola" })).toEqual({ id: 1 });
    expect(api.post).toHaveBeenCalledWith("/contact", { nombre: "Ana", comentario: "Hola" });
  });

  it("obtenerMensajes hace GET a /contact", async () => {
    api.get.mockResolvedValue({ data: [{ id: 1 }] });

    expect(await obtenerMensajes()).toEqual([{ id: 1 }]);
    expect(api.get).toHaveBeenCalledWith("/contact");
  });
});

describe("usuariosService", () => {
  it("obtenerUsuarios hace GET a /users", async () => {
    api.get.mockResolvedValue({ data: [{ id: 1 }, { id: 2 }] });

    expect(await obtenerUsuarios()).toHaveLength(2);
    expect(api.get).toHaveBeenCalledWith("/users");
  });

  it("obtenerUsuarioPorId devuelve null si no existe o el id es inválido", async () => {
    api.get.mockRejectedValueOnce(errorHttp(404));
    expect(await obtenerUsuarioPorId(99)).toBeNull();

    api.get.mockRejectedValueOnce(errorHttp(400));
    expect(await obtenerUsuarioPorId("x")).toBeNull();
  });

  it("obtenerUsuarioPorId devuelve el usuario y propaga otros errores", async () => {
    api.get.mockResolvedValueOnce({ data: { id: 2 } });
    expect(await obtenerUsuarioPorId(2)).toEqual({ id: 2 });
    expect(api.get).toHaveBeenCalledWith("/users/2");

    api.get.mockRejectedValueOnce(errorHttp(403));
    await expect(obtenerUsuarioPorId(2)).rejects.toBeTruthy();
  });

  it("crearUsuario, actualizarUsuario y eliminarUsuario usan el verbo y la ruta correctos", async () => {
    api.post.mockResolvedValue({ data: { id: 7 } });
    api.put.mockResolvedValue({ data: { id: 7, nombre: "Editado" } });
    api.delete.mockResolvedValue({ data: { mensaje: "Usuario eliminado" } });

    expect(await crearUsuario({ nombre: "Nuevo" })).toEqual({ id: 7 });
    expect(api.post).toHaveBeenCalledWith("/users", { nombre: "Nuevo" });

    expect(await actualizarUsuario(7, { nombre: "Editado" })).toEqual({ id: 7, nombre: "Editado" });
    expect(api.put).toHaveBeenCalledWith("/users/7", { nombre: "Editado" });

    expect(await eliminarUsuario(7)).toEqual({ mensaje: "Usuario eliminado" });
    expect(api.delete).toHaveBeenCalledWith("/users/7");
  });
});
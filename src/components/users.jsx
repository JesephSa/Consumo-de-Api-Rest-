import { useEffect, useState } from "react";
import { getUsers, createUser, updateUser, deleteUser } from "../api/usersApi";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", age: "" });

  // PAGINACIÓN
  const [currentPage, setCurrentPage] = useState(1);
  const USERS_PER_PAGE = 10;

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    const res = await getUsers();

    // 🔥 ELIMINAR DUPLICADOS AUTOMÁTICAMENTE (según email)
    const unique = [];
    const emails = new Set();

    for (let u of res.data) {
      if (!emails.has(u.email)) {
        emails.add(u.email);
        unique.push(u);
      }
    }

    // ordenar: los más nuevos primero
    const sorted = unique.reverse();

    setUsers(sorted);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newUser = await createUser(form);

    // Añadir al principio
    setUsers((prev) => [newUser.data, ...prev]);

    setForm({ name: "", email: "", age: "" });
    setCurrentPage(1);
  };

  const handleUpdate = async (id) => {
    const current = users.find((u) => u._id === id);

    const name = prompt("Nuevo nombre:", current.name);
    const email = prompt("Nuevo email:", current.email);
    const age = prompt("Nueva edad:", current.age);

    if (!name.trim() || !email.trim() || !age.trim()) {
      alert("Los campos no pueden quedar vacíos.");
      return;
    }

    const updated = await updateUser(id, { name, email, age });

    console.log("RESPUESTA DEL PUT:", updated.data);

    // 1) RECONSTRUIR OBJETO FINAL
    // Esto garantiza que quede con las 4 propiedades correctas
    const updatedUser = {
      _id: id,
      name,
      email,
      age,
    };

    // 2) REMOVER LO VIEJO Y REEMPLAZAR POR LA VERSIÓN NUEVA
    setUsers((prev) => prev.map((u) => (u._id === id ? updatedUser : u)));
  };

  const handleDelete = async (id) => {
    if (confirm("¿Seguro que deseas eliminar este usuario?")) {
      await deleteUser(id);
      setUsers((prev) => prev.filter((u) => u._id !== id));
    }
  };

  // PAGINACIÓN
  const startIndex = (currentPage - 1) * USERS_PER_PAGE;
  const endIndex = startIndex + USERS_PER_PAGE;
  const currentUsers = users.slice(startIndex, endIndex);
  const totalPages = Math.ceil(users.length / USERS_PER_PAGE);

  return (
    <div className="container py-5">
      <h1 className="text-center mb-4 fw-bold">Gestión de Usuarios</h1>

      {/* FORMULARIO */}
      <div className="card shadow-sm mb-5">
        <div className="card-header bg-primary text-white fw-semibold">
          Crear Usuario
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Nombre</label>
              <input
                type="text"
                className="form-control"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ingrese el nombre"
                required
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Ingrese el email"
                required
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Edad</label>
              <input
                type="number"
                className="form-control"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                placeholder="Edad"
                required
              />
            </div>

            <div className="col-12 text-end">
              <button className="btn btn-success px-4">Guardar</button>
            </div>
          </form>
        </div>
      </div>

      {/* LISTADO */}
      <div className="card shadow-sm">
        <div className="card-header bg-dark text-white fw-semibold">
          Lista de Usuarios
        </div>

        <div className="card-body p-0">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-dark">
              <tr>
                <th style={{ width: "25%" }}>Nombre</th>
                <th style={{ width: "25%" }}>Email</th>
                <th style={{ width: "15%" }}>Edad</th>
                <th className="text-center" style={{ width: "35%" }}>
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {currentUsers.map((u) => (
                <tr key={u._id}>
                  <td className="fw-semibold">{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.age}</td>
                  <td className="text-center">
                    <button
                      className="btn btn-warning btn-sm me-2"
                      onClick={() => handleUpdate(u._id)}
                    >
                      Editar
                    </button>

                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(u._id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* PAGINACIÓN */}
        <div className="card-footer d-flex justify-content-center">
          <nav>
            <ul className="pagination mb-0">
              <li className={`page-item ${currentPage === 1 && "disabled"}`}>
                <button
                  className="page-link"
                  onClick={() => setCurrentPage((p) => p - 1)}
                >
                  Anterior
                </button>
              </li>

              {Array.from({ length: totalPages }, (_, i) => (
                <li
                  key={i}
                  className={`page-item ${
                    currentPage === i + 1 ? "active" : ""
                  }`}
                >
                  <button
                    className="page-link"
                    onClick={() => setCurrentPage(i + 1)}
                  >
                    {i + 1}
                  </button>
                </li>
              ))}

              <li
                className={`page-item ${
                  currentPage === totalPages && "disabled"
                }`}
              >
                <button
                  className="page-link"
                  onClick={() => setCurrentPage((p) => p + 1)}
                >
                  Siguiente
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </div>
  );
}

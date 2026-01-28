const API_POPULAR = "http://localhost:3000/Popular";

// Guarda el id cuando se edita
let idEditando = null;

/* ======================
   CARGAR PRODUCTOS
====================== */
async function cargarAutos() {
  const res = await fetch(API_POPULAR);
  const lista = await res.json();
  renderCars(lista, "nameList");
}

/* ======================
   RENDERIZAR TABLA
====================== */
function renderCars(lista, contenedorId) {
  const contenedor = document.getElementById(contenedorId);
  contenedor.innerHTML = "";

  lista.forEach(cartica => {
    let statusClass;
    if(cartica.status == "bien"){
       statusClass="bg-success text-white fw-bold"
    }else if(cartica.status=="mal"){
       statusClass="bg-danger text-white fw-bold"
    }else{
       statusClass="bg-warning text-dark fw-bold"
    }
      
 

    contenedor.innerHTML += `
      <tr>
        <td>${cartica.title}</td>
        <td>${cartica.precio}</td>
        <td>${cartica.categoria}</td>
        <td class="${statusClass} text-center">
        
          ${cartica.status ?? "—"}
        </td>
        <td>${cartica.cantidad}
        <td>
          <button
            class="btn btn-warning btn-sm me-1"
            onclick="editarProducto('${cartica.id}')">
            Editar
          </button>
          <button
            class="btn btn-danger btn-sm"
            onclick="eliminarProducto('${cartica.id}')">
            Eliminar
          </button>
        </td>
      </tr>
    `;
  });
}

/* ======================
   AGREGAR / EDITAR
====================== */
async function agregarProducto() {
  const titulo = document.getElementById("Title").value;
  const precio = document.getElementById("Price").value;
  const categoria = document.getElementById("Category").value;
  const image = document.getElementById("imagen").value;
  const stock = document.getElementById("stock").value;
  const status = document.getElementById("status").value;

  if (!titulo || !precio || !categoria || !image || !stock) {
    Swal.fire("Error", "Todos los campos son requeridos", "error");
    return;
  }

  const stockStatus = stock > 0 && status === "agotado" ? "mal" : stock < 1 ? "agotado" : status;


  const nuevoProducto = {
    image: `./img/${image}.jpeg`,
    title: titulo,
    categoria: categoria,
    precio: `$${precio}`,
    status: stockStatus,
    cantidad:stock
  };

  if (idEditando) {
    // EDITAR
    await fetch(`${API_POPULAR}/${idEditando}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nuevoProducto)
    });

    Swal.fire("Actualizado", "Producto editado correctamente", "success");
    idEditando = null;
  } else {
    // CREAR
    await fetch(API_POPULAR, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nuevoProducto)
    });

    Swal.fire("Creado", "Producto agregado correctamente", "success");
  }

  limpiarFormulario();
  cargarAutos();
}

/* ======================
   ELIMINAR
====================== */
async function eliminarProducto(id) {
  const confirmacion = await Swal.fire({
    title: "¿Eliminar?",
    text: "Esta acción no se puede deshacer",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar"
  });

  if (confirmacion.isConfirmed) {
    await fetch(`${API_POPULAR}/${id}`, {
      method: "DELETE"
    });

    Swal.fire("Eliminado", "Producto eliminado", "success");
    cargarAutos();
  }
}

/* ======================
   EDITAR (CARGA FORM)
====================== */
async function editarProducto(id) {
  const res = await fetch(`${API_POPULAR}/${id}`);
  const producto = await res.json();

  document.getElementById("Title").value = producto.title;
  document.getElementById("Price").value = producto.precio.replace("$", "");
  document.getElementById("Category").value = producto.categoria;
  document.getElementById("imagen").value =
    producto.image.replace("./img/", "").replace(".jpeg", "");

  idEditando = id;

  Swal.fire("Modo edición", "Edita el producto y guarda", "info");
}

/* ======================
   LIMPIAR FORMULARIO
====================== */
function limpiarFormulario() {
  document.getElementById("Title").value = "";
  document.getElementById("Price").value = "";
  document.getElementById("Category").value = "";
  document.getElementById("imagen").value = "";
}

/* ======================
   INIT
====================== */
cargarAutos();

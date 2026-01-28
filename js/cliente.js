const API_POPULAR = "http://localhost:3000/Popular";
const API_CARRITO = "http://localhost:3000/carrito";
// 🧠 Guardamos el producto seleccionado
let productoSeleccionadoId = null;

/* =========================
   CARGAR PRODUCTOS
========================= */
async function cargarAutos() {
  const resPopular = await fetch(API_POPULAR);
  const popular = await resPopular.json();
  renderCars(popular, "car-list");
}

/* =========================
   RENDERIZAR CARDS
========================= */
function renderCars(lista, contenedorId) {
  const contenedor = document.getElementById(contenedorId);
  contenedor.innerHTML = "";

  lista.forEach(cartica => {
    if (cartica.status === "bien") {
      contenedor.innerHTML += `
        <div class="col-md-3 mb-4">
          <div class="card car-card border-3 border-white shadow-sm text-white">
            <div class="card-body">

              <div class="text-center">
                <h6 class="fw-bold mb-1">${cartica.title}</h6>
                <small>${cartica.categoria}</small>
              </div>

              <img src="${cartica.image}" class="img-fluid my-3">

              <div class="text-center">
                <strong>${cartica.precio}</strong>
              </div>

              <button 
                class="btn btn-danger w-100 mt-2"
                onclick="openModal('${cartica.title}', '${cartica.categoria}', '${cartica.precio}', '${cartica.id}')">
                Buy now
              </button>

            </div>
          </div>
        </div>
      `;
    }
  });
}

/* =========================
   ABRIR MODAL
========================= */
function openModal(title, categoria, precio, id) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalCategory").textContent = categoria;
  document.getElementById("modalPrice").textContent = precio;

  productoSeleccionadoId = id;

  const modal = new bootstrap.Modal(document.getElementById("gameModal"));
  modal.show();
}

/* =========================
   BOTÓN WHATSAPP
========================= */
const btnWhatsapp = document.getElementById("btnWhatsapp");
btnWhatsapp.addEventListener("click", () => {
  const title = document.getElementById("modalTitle").textContent;
  const precio = document.getElementById("modalPrice").textContent;

  const telefono = "573122450606";
  const mensaje = `Hola, estoy interesado en comprar ${title} por ${precio}`;

  window.open(
    `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`,
    "_blank"
  );
});

/* =========================
   BOTÓN COMPRAR
========================= */
const btnBuy = document.getElementById("compra");

btnBuy.addEventListener("click", async () => {
  if (!productoSeleccionadoId) return;

  const confirmacion = await Swal.fire({
    title: "¿Agregar al carrito?",
    text: "¿Desea agregar este producto al carrito?",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Sí, agregar",
    cancelButtonText: "Cancelar"
  });

  if (!confirmacion.isConfirmed) return;

  // 🔹 Obtener producto
  const res = await fetch(`${API_POPULAR}/${productoSeleccionadoId}`);
  const producto = await res.json();

  if (producto.cantidad <= 0) {
    Swal.fire("Sin stock", "Producto agotado", "error");
    return;
  }

  // 🔹 Ver si ya existe en el carrito
  const resCarrito = await fetch(API_CARRITO);
  const carrito = await resCarrito.json();

  const existe = carrito.find(
    p => p.productoId === producto.id
  );

  if (existe) {
    // 🔁 Aumentar cantidad
    await fetch(`${API_CARRITO}/${existe.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cantidad: existe.cantidad + 1
      })
    });
  } else {
    // ➕ Nuevo producto en carrito
    await fetch(API_CARRITO, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productoId: producto.id,
        title: producto.title,
        precio: producto.precio,
        cantidad: 1
      })
    });
  }

  Swal.fire("✔ Agregado", "Producto agregado al carrito", "success");

  // 🔒 Cerrar modal
  bootstrap.Modal.getInstance(
    document.getElementById("gameModal")
  ).hide();
});

async function mostrarCarrito() {
  const res = await fetch(API_CARRITO);
  const carrito = await res.json();

  const contenedor = document.getElementById("carrito");
  contenedor.innerHTML = "";

  if (carrito.length === 0) {
    contenedor.innerHTML = "<p>El carrito está vacío 🫙</p>";
    return;
  }

  let total = 0;

  carrito.forEach(item => {
  const precio = Number(item.precio.replace(/\D/g, ""));
  const subtotal = precio * item.cantidad;

  total += subtotal;

  contenedor.innerHTML += `
    <div>
      <strong>${item.title}</strong><br>
      Precio: $${precio.toLocaleString()}<br>
      Cantidad: ${item.cantidad}<br>
      Subtotal: $${subtotal.toLocaleString()}
    </div>
  `;
});


  contenedor.innerHTML += `
    <h4 class="mt-3">Total: $${total}</h4>
  `;
}
mostrarCarrito();

/* =========================
   INICIAR
========================= */
cargarAutos();

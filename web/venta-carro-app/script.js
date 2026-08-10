const API_POPULAR = "http://localhost:3000/Popular";
const API_RECOM = "http://localhost:3000/recomendaciones";

async function cargarAutos() {
  const resPopular = await fetch(API_POPULAR);
  const popular = await resPopular.json();

  const resRecom = await fetch(API_RECOM);
  const recomendaciones = await resRecom.json();

  renderCars(popular, "car-list", "Popular");
  renderCars(recomendaciones, "car-list2", "recomendaciones");
}

function renderCars(lista, contenedorId, tipo) {
  const contenedor = document.getElementById(contenedorId);
  contenedor.innerHTML = "";

  lista.forEach(cartica => {
    contenedor.innerHTML += `
      <div class="col">
        <div class="card car-card border-0 shadow-sm">
          <div class="card-body">

            <div class="d-flex justify-content-between">
              <div>
                <h6 class="fw-bold mb-0">${cartica.title}</h6>
                <small>${cartica.categoria}</small>
              </div>

              <div
                class="heart ${cartica.favorito ? "is-active" : ""}"
                data-id="${cartica.id}"
                data-tipo="${tipo}"
              ></div>
            </div>

            <img src="${cartica.image}" class="img-fluid my-3">

            <div class="d-flex justify-content-between small">
              <span>${cartica.span1}</span>
              <span>${cartica.span2}</span>
              <span>${cartica.span3}</span>
            </div>

            <div class="d-flex justify-content-between mt-2">
              <strong>${cartica.precio}</strong>
              <button class="btn btn-primary btn-sm">Rent Now</button>
            </div>

          </div>
        </div>
      </div>
    `;
  });
}

document.addEventListener("click", async (e) => {
  if (!e.target.classList.contains("heart")) return;

  const heart = e.target;
  const id = heart.dataset.id;
  const tipo = heart.dataset.tipo;

  const url =
    tipo === "Popular"
      ? `${API_POPULAR}/${id}`
      : `${API_RECOM}/${id}`;

  const nuevoEstado = !heart.classList.contains("is-active");

  // ✅ 1. UI inmediata (no se pierde diseño)
  heart.classList.toggle("is-active");

  // ✅ 2. Guardar en backend
  try {
    await fetch(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ favorito: nuevoEstado })
    });
  } catch (error) {
    // ❌ rollback visual si falla
    heart.classList.toggle("is-active");
    console.error("Error al guardar favorito", error);
  }

});




cargarAutos();
// ==================== DOM ELEMENTS ====================
const catogoriesContainer = document.getElementById("categoriesContainer");
const treesContainer = document.getElementById("treesContainer");
const loadingSpinner = document.getElementById("loadingSpinner");

const treeDetailsModal = document.getElementById("tree-details-modal");
const modalImage = document.getElementById("modalImage");
const modalCategory = document.getElementById("modalCategory");
const modalDescription = document.getElementById("modalDescription");
const modalPrice = document.getElementById("modalPrice");
const modalTitle = document.getElementById("modalTitle");

const cartContainer = document.getElementById("cartContainer");
const emptyCartMessage = document.getElementById("emptyCartMessage");
const totalPriceEl = document.getElementById("totalPrice");

// ==================== CART DATA ====================
let cart = [];

// ==================== CATEGORY FUNCTIONS ====================
async function loadCategories() {
  const res = await fetch("https://openapi.programming-hero.com/api/categories");
  const data = await res.json();

  catogoriesContainer.innerHTML = "";

  data.categories.forEach(categorie => {
    const btn = document.createElement("button");
    btn.className = "btn btn-outline w-full";
    btn.innerText = categorie.category_name;
    btn.onclick = () => selectCategorie(categorie.id, btn);
    catogoriesContainer.appendChild(btn);
  });
}

async function selectCategorie(categorieId, btn) {
  showLoading();

  const res = await fetch(`https://openapi.programming-hero.com/api/category/${categorieId}`);
  const data = await res.json();

  displayTrees(data.plants);
  hiddenLoading();

  const allBtn = document.querySelectorAll("#categoriesContainer button, #allTreesbtn");
  allBtn.forEach(b => {
    b.classList.remove("btn-primary");
    b.classList.add("btn-outline");
  });

  btn.classList.remove("btn-outline");
  btn.classList.add("btn-primary");
}

// ==================== TREE FUNCTIONS ====================
function showLoading() {
  loadingSpinner.classList.remove("hidden");
  treesContainer.innerHTML = "";
}

function hiddenLoading() {
  loadingSpinner.classList.add("hidden");
}

async function loadTrease() {
  const res = await fetch("https://openapi.programming-hero.com/api/plants");
  const data = await res.json();
  displayTrees(data.plants);
}

function displayTrees(trees) {
  treesContainer.innerHTML = "";

  trees.forEach((tree) => {
    const card = document.createElement("div");

    card.className = `card bg-white shadow-sm border-b-2 ${
      tree.price > 500 ? "border-red-500" : "border-green-500"
    }`;

    card.innerHTML = `
      <figure>
        <img src="${tree.image}" class="h-48 w-full object-cover"/>
      </figure>
      <div class="card-body">
        <h2 class="card-title cursor-pointer" onclick="openTreeModel(${tree.id})">${tree.name}</h2>
        <p class="truncate">${tree.description}</p>
        <div class="badge badge-success badge-outline">${tree.category}</div>

        <div class="flex justify-between items-center mt-2">
          <h2 class="font-bold text-xl ${
            tree.price > 500 ? "text-red-500" : "text-green-500"
          }">$${tree.price}</h2>
          <button class="btn btn-primary" onclick="addToCart(${tree.id})">Cart</button>
        </div>
      </div>
    `;

    treesContainer.appendChild(card);
  });
}

function showAllTrees(btn) {
  showLoading();

  loadTrease().then(() => {
    hiddenLoading();
  });

  const allBtn = document.querySelectorAll("#categoriesContainer button, #allTreesbtn");
  allBtn.forEach((b) => {
    b.classList.remove("btn-primary");
    b.classList.add("btn-outline");
  });

  btn.classList.remove("btn-outline");
  btn.classList.add("btn-primary");
}

// ==================== TREE DETAILS MODAL ====================
async function openTreeModel(treeId) {
  const res = await fetch(`https://openapi.programming-hero.com/api/plant/${treeId}`);
  const data = await res.json();
  const plantDetails = data.plant;

  modalTitle.textContent = plantDetails.name;
  modalImage.src = plantDetails.image;
  modalCategory.textContent = plantDetails.category;
  modalDescription.textContent = plantDetails.description;
  modalPrice.textContent = plantDetails.price;

  treeDetailsModal.showModal();
}

// ==================== CART FUNCTIONS ====================
async function addToCart(treeId) {
  // Fetch tree details
  const res = await fetch(`https://openapi.programming-hero.com/api/plant/${treeId}`);
  const data = await res.json();
  const tree = data.plant;

  // Check if tree is already in cart
  const existing = cart.find(item => item.id === tree.id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      id: tree.id,
      name: tree.name,
      price: tree.price,
      quantity: 1,
      image: tree.image
    });
  }

  updateCartUI();
}

function removeFromCart(treeId) {
  cart = cart.filter(item => item.id !== treeId);
  updateCartUI();
}

function updateCartUI() {
  cartContainer.innerHTML = "";

  if (cart.length === 0) {
    emptyCartMessage.style.display = "block";
    totalPriceEl.textContent = "$0";
    return;
  } else {
    emptyCartMessage.style.display = "none";
  }

  let total = 0;

  cart.forEach(item => {
    total += item.price * item.quantity;

    const cartItem = document.createElement("div");
    cartItem.className = "card card-body bg-slate-100 flex justify-between items-center";

    cartItem.innerHTML = `
      <div class="flex items-center gap-4">
        <img src="${item.image}" class="w-16 h-16 object-cover rounded"/>
        <div>
          <h2 class="font-bold">${item.name}</h2>
          <p>$${item.price} × ${item.quantity}</p>
        </div>
      </div>
      <div class="flex flex-col items-end">
        <button class="btn btn-ghost btn-sm mb-2" onclick="removeFromCart(${item.id})">X</button>
        <p class="font-semibold text-lg">$${item.price * item.quantity}</p>
      </div>
    `;

    cartContainer.appendChild(cartItem);
  });

  totalPriceEl.textContent = `$${total}`;
}

// ==================== INITIAL LOAD ====================
loadCategories();
loadTrease();
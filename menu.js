let cart = [];

// Exchange Rate: 1 USD = 280 PKR (Aap isay adjust kar sakte hain)
const USD_TO_PKR = 280; 
const DELIVERY_FEE_PKR = 150;
const TAX_RATE = 0.16; // 16% Tax

const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const cartItemsContainer = document.getElementById('cartItems');
const subTotalEl = document.getElementById('subTotal');
const taxAmountEl = document.getElementById('taxAmount');
const grandTotalEl = document.getElementById('grandTotal');
const openCartBtn = document.getElementById('openCartBtn');
const closeCartBtn = document.getElementById('closeCart');

// Open / Close Cart Panel
openCartBtn?.addEventListener('click', () => {
  cartSidebar.classList.add('active');
  cartOverlay.classList.add('active');
});

closeCartBtn?.addEventListener('click', closeCart);
cartOverlay?.addEventListener('click', closeCart);
document.getElementById('addMoreBtn')?.addEventListener('click', closeCart);

function closeCart() {
  cartSidebar.classList.remove('active');
  cartOverlay.classList.remove('active');
}

// Add Item To Cart (From Menu Cards)
document.querySelectorAll('.order-link, .price-btn, .arrow-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    const card = btn.closest('.menu-card');
    const title = card.querySelector('h4, h3').innerText;
    const imgSrc = card.querySelector('img').src;
    
    // Price extraction (e.g. "8.99$" -> 8.99)
    const priceText = card.querySelector('.price-btn span')?.innerText || "8.99$";
    const priceUSD = parseFloat(priceText.replace(/[^0-9.]/g, '')) || 8.99;

    const existing = cart.find(item => item.title === title);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ title, priceUSD, imgSrc, qty: 1 });
    }

    renderCart();
    cartSidebar.classList.add('active');
    cartOverlay.classList.add('active');
  });
});

// Render Cart & Handle PKR Conversions
function renderCart() {
  cartItemsContainer.innerHTML = '';
  let subTotalUSD = 0;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<p style="text-align:center; padding:20px; color:#888;">Cart is empty</p>';
    subTotalEl.innerText = `Rs. 0`;
    taxAmountEl.innerText = `Rs. 0`;
    grandTotalEl.innerText = `Rs. 0`;
    return;
  }

  cart.forEach((item, index) => {
    subTotalUSD += item.priceUSD * item.qty;
    
    // Item price in PKR convert ki ja rahi hai
    const itemPricePKR = Math.round(item.priceUSD * USD_TO_PKR);
    const itemTotalPKR = itemPricePKR * item.qty;

    const itemHTML = `
      <div class="cart-item-card">
        <div class="cart-item-left">
          <img src="${item.imgSrc}" class="cart-item-img" alt="${item.title}">
          <div class="cart-item-details">
            <h4>${item.title}</h4>
            <div class="price">Rs. ${itemTotalPKR} <span style="font-size:11px; color:#888;">($${item.priceUSD} each)</span></div>
          </div>
        </div>
        <div class="qty-box">
          <!-- Jab quantity 1 ho toh minus/trash icon click karne par item remove ho jayega -->
          <span class="qty-btn" onclick="updateQty(${index}, -1)" style="cursor:pointer;">
            ${item.qty === 1 ? '🗑️' : '-'}
          </span>
          <span style="font-weight:700;">${item.qty}</span>
          <span class="qty-btn" onclick="updateQty(${index}, 1)" style="cursor:pointer;">+</span>
        </div>
      </div>
    `;
    cartItemsContainer.innerHTML += itemHTML;
  });

  // Calculations in PKR
  const subTotalPKR = Math.round(subTotalUSD * USD_TO_PKR);
  const taxAmountPKR = Math.round(subTotalPKR * TAX_RATE);
  const grandTotalPKR = subTotalPKR > 0 ? (subTotalPKR + taxAmountPKR + DELIVERY_FEE_PKR) : 0;

  // Update UI Text fields
  subTotalEl.innerText = `Rs. ${subTotalPKR}`;
  taxAmountEl.innerText = `Rs. ${taxAmountPKR}`;
  grandTotalEl.innerText = `Rs. ${grandTotalPKR}`;
}

// Update Quantity Function (+ / - / Delete)
function updateQty(index, change) {
  cart[index].qty += change;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1); // Remove item if quantity goes below 1
  }
  renderCart();
}
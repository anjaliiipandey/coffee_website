// Mobile navigation
const navLinks = document.querySelectorAll('.nav-menu .nav-link');
const menuOpenButton = document.querySelector('#menu-open-button');
const menuCloseButton = document.querySelector('#menu-close-button');
menuOpenButton?.addEventListener('click', () => document.body.classList.toggle('show-mobile-menu'));
menuCloseButton?.addEventListener('click', () => document.body.classList.remove('show-mobile-menu'));
navLinks.forEach(link => link.addEventListener('click', () => document.body.classList.remove('show-mobile-menu')));

// Testimonials slider
if (window.Swiper && document.querySelector('.slider-wrapper')) {
  new Swiper('.slider-wrapper', {
    loop: true, grabCursor: true, spaceBetween: 25,
    pagination: { el: '.swiper-pagination', clickable: true, dynamicBullets: true },
    navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
    breakpoints: { 0: { slidesPerView: 1 }, 768: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }
  });
}

// Product catalogue: demo prices and products, editable here.
const products = [
  {id:1,name:'Classic Cappuccino',category:'Coffee',price:120,image:'addimages/hot-beverages.png',description:'Espresso with steamed milk and a soft layer of foam.'},
  {id:2,name:'Rich Espresso',category:'Coffee',price:90,image:'addimages/hot-beverages.png',description:'A bold, aromatic shot for true coffee lovers.'},
  {id:3,name:'Cafe Latte',category:'Coffee',price:140,image:'addimages/hot-beverages.png',description:'Smooth espresso blended with creamy steamed milk.'},
  {id:4,name:'Cold Coffee',category:'Cold Drinks',price:150,image:'addimages/cold-beverages.png',description:'Chilled, creamy coffee for a refreshing break.'},
  {id:5,name:'Fruit Cooler',category:'Cold Drinks',price:110,image:'addimages/refreshment.png',description:'A cool and fruity refreshing drink.'},
  {id:6,name:'Coffee Combo',category:'Snacks',price:220,image:'addimages/special-combo.png',description:'A satisfying snack and coffee combination.'},
  {id:7,name:'Chocolate Dessert',category:'Snacks',price:130,image:'addimages/desserts.png',description:'A sweet treat to complete your coffee break.'},
  {id:8,name:'Burger & Fries',category:'Snacks',price:180,image:'addimages/burger-frenchfries.png',description:'A classic quick bite with crispy fries.'}
];
const readStore = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
let cart = readStore('coffeeCart', []);
const productGrid = document.querySelector('#product-grid');
const cartCount = document.querySelector('#cart-count');
const cartItems = document.querySelector('#cart-items');
const cartTotal = document.querySelector('#cart-total');
const money = amount => `₹${amount.toFixed(2)}`;
function saveCart(){ localStorage.setItem('coffeeCart', JSON.stringify(cart)); renderCart(); }
function renderProducts(){
  if (!productGrid) return;
  const term = (document.querySelector('#product-search')?.value || '').trim().toLowerCase();
  const category = document.querySelector('#category-filter')?.value || 'all';
  const filtered = products.filter(p => (category === 'all' || p.category === category) && `${p.name} ${p.description}`.toLowerCase().includes(term));
  productGrid.innerHTML = filtered.length ? filtered.map(p => `<article class="product-card"><img src="${p.image}" alt="${p.name}"><div class="product-card-content"><h3>${p.name}</h3><p>${p.description}</p><span class="product-price">${money(p.price)}</span><button class="action-button add-to-cart" data-id="${p.id}">Add to Cart</button></div></article>`).join('') : '<p>No products found. Try another search.</p>';
}
function renderCart(){
  if (!cartItems) return;
  const count = cart.reduce((sum,item)=>sum+item.quantity,0);
  cartCount.textContent = count;
  if (!cart.length) cartItems.innerHTML = '<p>Your cart is empty. Add something delicious!</p>';
  else cartItems.innerHTML = cart.map(item => { const p=products.find(product=>product.id===item.id); return `<div class="cart-row"><div><strong>${p.name}</strong><small>${money(p.price)} each</small></div><div class="quantity-controls"><button data-action="minus" data-id="${p.id}" aria-label="Decrease ${p.name}">−</button><span>${item.quantity}</span><button data-action="plus" data-id="${p.id}" aria-label="Increase ${p.name}">+</button><button data-action="remove" data-id="${p.id}" aria-label="Remove ${p.name}">×</button></div></div>`; }).join('');
  const total = cart.reduce((sum,item)=>sum+products.find(p=>p.id===item.id).price*item.quantity,0);
  cartTotal.textContent = money(total);
  document.querySelector('#checkout-button').disabled = !cart.length;
}
function openModal(id){ const el=document.getElementById(id); el.classList.add('is-open'); el.setAttribute('aria-hidden','false'); }
function closeModal(id){ const el=document.getElementById(id); el.classList.remove('is-open'); el.setAttribute('aria-hidden','true'); }
productGrid?.addEventListener('click', e => { const btn=e.target.closest('.add-to-cart'); if(!btn)return; const id=Number(btn.dataset.id); const item=cart.find(i=>i.id===id); if(item)item.quantity++; else cart.push({id,quantity:1}); saveCart(); btn.textContent='Added ✓'; setTimeout(()=>btn.textContent='Add to Cart',900); });
document.querySelector('#product-search')?.addEventListener('input',renderProducts);
document.querySelector('#category-filter')?.addEventListener('change',renderProducts);
document.querySelector('#cart-open-button')?.addEventListener('click',()=>openModal('cart-modal'));
cartItems?.addEventListener('click',e=>{const btn=e.target.closest('button[data-action]');if(!btn)return;const id=Number(btn.dataset.id);const item=cart.find(i=>i.id===id);if(!item)return;if(btn.dataset.action==='plus')item.quantity++;if(btn.dataset.action==='minus')item.quantity--;if(btn.dataset.action==='remove'||item.quantity<=0)cart=cart.filter(i=>i.id!==id);saveCart();});
document.querySelectorAll('[data-close]').forEach(btn=>btn.addEventListener('click',()=>closeModal(btn.dataset.close)));
document.querySelectorAll('.modal-backdrop').forEach(backdrop=>backdrop.addEventListener('click',e=>{if(e.target===backdrop)closeModal(backdrop.id);}));
document.querySelector('#checkout-button')?.addEventListener('click',()=>{if(cart.length){closeModal('cart-modal');openModal('checkout-modal');}});
document.querySelector('#checkout-form')?.addEventListener('submit',e=>{
  e.preventDefault(); if(!cart.length)return;
  const form=new FormData(e.currentTarget); const order={orderId:`CF${Date.now().toString().slice(-7)}`,customer:form.get('customer'),phone:form.get('phone'),address:form.get('address'),payment:form.get('payment'),items:cart.map(item=>({...item})),total:cart.reduce((sum,item)=>sum+products.find(p=>p.id===item.id).price*item.quantity,0),createdAt:new Date().toLocaleString()};
  const orders=readStore('coffeeOrders',[]);orders.push(order);localStorage.setItem('coffeeOrders',JSON.stringify(orders));renderOrders();cart=[];saveCart();e.currentTarget.reset();closeModal('checkout-modal');document.querySelector('#order-success-message').textContent=`Thank you, ${order.customer}! Your demo order ${order.orderId} for ${money(order.total)} has been saved in this browser.`;openModal('success-modal');
});
// Contact form demo: validates and saves messages in this browser.
document.querySelector('#contact-form')?.addEventListener('submit',e=>{e.preventDefault();const form=e.currentTarget;const data=Object.fromEntries(new FormData(form).entries());const messages=readStore('coffeeMessages',[]);messages.push({...data,submittedAt:new Date().toLocaleString()});localStorage.setItem('coffeeMessages',JSON.stringify(messages));let status=form.querySelector('.form-status');if(!status){status=document.createElement('p');status.className='form-status';form.append(status);}status.textContent='Thank you! Your message has been saved (demo).';form.reset();});
renderProducts();renderCart();
// My Orders functionality
function renderOrders() {
    const ordersList = document.querySelector('#orders-list');

    if (!ordersList) return;

    const orders = readStore('coffeeOrders', []);

    if (orders.length === 0) {
        ordersList.innerHTML = '<p>No orders placed yet.</p>';
        return;
    }

    ordersList.innerHTML = orders.slice().reverse().map(order => `
        <div class="order-card">
            <h3>Order ID: ${order.orderId}</h3>
            <p><strong>Customer:</strong> ${order.customer}</p>
            <p><strong>Date:</strong> ${order.createdAt}</p>
            <p><strong>Phone:</strong> ${order.phone}</p>
            <p><strong>Address:</strong> ${order.address}</p>
            <p><strong>Payment:</strong> ${order.payment}</p>

            <h4>Ordered Items:</h4>
            <ul>
                ${order.items.map(item => {
                    const product = products.find(p => p.id === item.id);
                    return `<li>${product ? product.name : 'Product'} × ${item.quantity}</li>`;
                }).join('')}
            </ul>

            <h3>Total: ${money(order.total)}</h3>
            <p class="order-status">
    Status: ${order.status || 'Order Placed'}
</p>

${order.status === 'Cancelled' ? '' : `
    <button class="cancel-order-btn"
        onclick="cancelOrder('${order.orderId}')">
        Cancel Order
    </button>
`}
        </div>
    `).join('');
}
// Cancel Order Function
function cancelOrder(orderId) {
    let orders = readStore('coffeeOrders', []);

    orders = orders.map(order => {
        if (order.orderId === orderId) {
            order.status = 'Cancelled';
        }
        return order;
    });

    localStorage.setItem('coffeeOrders', JSON.stringify(orders));

    renderOrders();
}
renderOrders();
// Back to Top Functionality
const backToTop = document.querySelector('#back-to-top');

window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
        backToTop.style.display = 'block';
    } else {
        backToTop.style.display = 'none';
    }
});

backToTop.addEventListener('click', () => {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});
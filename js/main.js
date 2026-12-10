/* ============================================================
   斌斌咖啡 · 共用脚本 main.js
   知识点：变量 / 函数 / 事件监听 / DOM 操作 / localStorage /
           数组方法 / 表单校验 / 定时器 / URL 参数读取
   ============================================================ */

/* ---------- 商品数据（静态示例数据，内联在 JS 中） ---------- */
const PRODUCTS = [
  { id: 1,  name: "经典美式",     cat: "coffee",  price: 18,  img: "assets/coffee1.jpg", desc: "深烘咖啡豆萃取，口感醇厚，微苦回甘，清爽不腻。" },
  { id: 2,  name: "拿铁",         cat: "coffee",  price: 22,  img: "assets/coffee2.jpg", desc: "浓缩咖啡融合顺滑蒸奶，绵密奶泡，温柔丝滑。" },
  { id: 3,  name: "卡布奇诺",     cat: "coffee",  price: 22,  img: "assets/coffee3.jpg", desc: "咖啡、蒸奶与奶泡三比一经典配比，香气浓郁。" },
  { id: 4,  name: "摩卡",         cat: "coffee",  price: 25,  img: "assets/coffee4.jpg", desc: "巧克力与咖啡的甜蜜相遇，顶部奶油轻盈蓬松。" },
  { id: 5,  name: "生椰拿铁",     cat: "coffee",  price: 26,  img: "assets/coffee5.jpg", desc: "椰乳搭配浓缩咖啡，清甜椰香，夏日人气款。" },
  { id: 6,  name: "冷萃咖啡",     cat: "cold",    price: 24,  img: "assets/coffee6.jpg", desc: "低温慢萃 12 小时，果酸明亮，低酸不刺激。" },
  { id: 7,  name: "手冲单品 · 耶加雪菲", cat: "beans", price: 32, img: "assets/banner2.jpg", desc: "埃塞俄比亚豆，柑橘与花香调性，干净明亮。" },
  { id: 8,  name: "精品咖啡豆 · 500g 袋装", cat: "beans", price: 68, img: "assets/beans2.jpg", desc: "店内拼配豆，坚果巧克力风味，适合家用咖啡机。" }
];

/* ---------- 1. 导航：当前页面高亮 + 移动端菜单 ---------- */
(function initNav() {
  const fileName = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-menu a").forEach((a) => {
    if (a.getAttribute("href") === fileName) a.classList.add("active");
  });

  const toggle = document.querySelector(".nav-toggle");
  const menu = document.querySelector(".nav-menu");
  if (toggle && menu) {
    toggle.addEventListener("click", () => menu.classList.toggle("open"));
  }
})();

/* ---------- 2. 购物车：localStorage 读写 ---------- */
const CART_KEY = "coffee_cart";

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(id, qty, spec) {
  const cart = getCart();
  const exist = cart.find((item) => item.id === id && item.spec === spec);
  if (exist) {
    exist.qty += qty;
  } else {
    const product = PRODUCTS.find((p) => p.id === id);
    cart.push({ id, name: product.name, price: product.price, img: product.img, spec: spec || "标准杯", qty });
  }
  saveCart(cart);
  alert("已加入购物车：" + (productName(id)));
}

function productName(id) {
  const p = PRODUCTS.find((x) => x.id === id);
  return p ? p.name : "";
}

function updateCartBadge() {
  const badge = document.querySelector(".cart-badge");
  if (!badge) return;
  const total = getCart().reduce((sum, item) => sum + item.qty, 0);
  badge.textContent = total;
}

/* 购物车页面渲染 */
function renderCart() {
  const tbody = document.querySelector("#cart-body");
  if (!tbody) return;
  const cart = getCart();
  const emptyTip = document.querySelector("#cart-empty");
  const wrap = document.querySelector("#cart-table-wrap");

  if (cart.length === 0) {
    emptyTip.style.display = "block";
    wrap.style.display = "none";
    return;
  }
  emptyTip.style.display = "none";
  wrap.style.display = "block";

  tbody.innerHTML = "";
  let total = 0;
  cart.forEach((item, index) => {
    const subtotal = item.price * item.qty;
    total += subtotal;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><img src="${item.img}" alt="${item.name}" style="width:60px;height:60px;object-fit:cover;border-radius:8px;"></td>
      <td>${item.name}<br><small style="color:#7a6a5c;">规格：${item.spec}</small></td>
      <td>￥${item.price.toFixed(2)}</td>
      <td>
        <button class="qty-btn" data-index="${index}" data-action="dec">−</button>
        <input type="number" value="${item.qty}" min="1" data-index="${index}" class="qty-input" style="width:56px;text-align:center;">
        <button class="qty-btn" data-index="${index}" data-action="inc">＋</button>
      </td>
      <td>￥${subtotal.toFixed(2)}</td>
      <td><button class="btn btn-danger" data-index="${index}" data-action="del" style="padding:6px 12px;font-size:13px;">删除</button></td>`;
    tbody.appendChild(tr);
  });

  document.querySelector("#cart-total").textContent = "￥" + total.toFixed(2);

  /* 绑定增减删事件 */
  tbody.querySelectorAll("button[data-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const i = Number(btn.dataset.index);
      const action = btn.dataset.action;
      const cart = getCart();
      if (action === "inc") cart[i].qty += 1;
      if (action === "dec") cart[i].qty = Math.max(1, cart[i].qty - 1);
      if (action === "del") cart.splice(i, 1);
      saveCart(cart);
      renderCart();
    });
  });

  tbody.querySelectorAll(".qty-input").forEach((input) => {
    input.addEventListener("change", () => {
      const i = Number(input.dataset.index);
      const cart = getCart();
      cart[i].qty = Math.max(1, Number(input.value) || 1);
      saveCart(cart);
      renderCart();
    });
  });
}

/* ---------- 3. 首页轮播 ---------- */
function initCarousel() {
  const track = document.querySelector(".carousel-track");
  if (!track) return;
  const slides = track.children.length;
  let index = 0;
  const dotsWrap = document.querySelector(".carousel-dots");

  for (let i = 0; i < slides; i++) {
    const dot = document.createElement("span");
    if (i === 0) dot.classList.add("active");
    dot.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(dot);
  }

  function goTo(i) {
    index = (i + slides) % slides;
    track.style.transform = `translateX(-${index * 100}%)`;
    dotsWrap.querySelectorAll("span").forEach((d, k) => d.classList.toggle("active", k === index));
  }

  document.querySelector(".carousel-btn.prev")?.addEventListener("click", () => goTo(index - 1));
  document.querySelector(".carousel-btn.next")?.addEventListener("click", () => goTo(index + 1));

  setInterval(() => goTo(index + 1), 4000);
}

/* ---------- 4. 产品分类筛选 ---------- */
function initFilter() {
  const tabs = document.querySelectorAll(".filter-tabs button");
  const cards = document.querySelectorAll(".product-card");
  if (!tabs.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const cat = tab.dataset.cat;
      cards.forEach((card) => {
        card.style.display = (cat === "all" || card.dataset.cat === cat) ? "" : "none";
      });
    });
  });
}



/* ---------- 5. FAQ 折叠面板 ---------- */
function initFaq() {
  document.querySelectorAll(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.parentElement;
      const answer = item.querySelector(".faq-a");
      const isOpen = item.classList.contains("open");

      document.querySelectorAll(".faq-item.open").forEach((el) => {
        el.classList.remove("open");
        el.querySelector(".faq-a").style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add("open");
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
    });
  });
}

/* ---------- 6. 表单校验工具 ---------- */
function showError(input, msg) {
  const tip = input.closest(".form-group")?.querySelector(".form-error");
  if (tip) {
    tip.textContent = msg;
    tip.style.display = "block";
  }
  return false;
}

function clearError(input) {
  const tip = input.closest(".form-group")?.querySelector(".form-error");
  if (tip) tip.style.display = "none";
}

const isPhone = (v) => /^1[3-9]\d{9}$/.test(v);
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isEmpty = (v) => v.trim() === "";

/* 登录表单（云端） */
function initLoginForm() {
  const form = document.querySelector("#login-form");
  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = form.email;
    const pwd = form.password;
    const globalErr = document.querySelector("#login-global-error");
    const btn = document.querySelector("#login-btn");
    let ok = true;

    if (!isEmail(email.value)) ok = showError(email, "请输入正确的邮箱地址");
    else clearError(email);

    if (isEmpty(pwd.value) || pwd.value.length < 6) ok = showError(pwd, "密码至少 6 位");
    else clearError(pwd);

    if (!ok) return;

    if (typeof cloud === "undefined") {
      if (globalErr) globalErr.textContent = "云服务未加载，请刷新页面重试";
      return;
    }

    btn.disabled = true;
    btn.textContent = "登录中...";
    if (globalErr) globalErr.textContent = "";

    const { data: session, error } = await cloud.auth.signInWithPassword({
      email: email.value.trim(),
      password: pwd.value,
    });

    if (error) {
      if (globalErr) globalErr.textContent = "账号或密码错误，请重试";
      btn.disabled = false;
      btn.textContent = "登 录";
      return;
    }

    if (session) {
      localStorage.setItem("coffee_user", JSON.stringify({
        email: session.user?.email || email.value.trim(),
        name: session.user?.name || session.user?.email || email.value.trim(),
      }));
      alert("登录成功，欢迎回来！");
      location.href = "index.html";
    }
  });
}

/* 注册表单（云端） */
function initRegisterForm() {
  const form = document.querySelector("#register-form");
  if (!form) return;
  let pendingOtp = null; // { email, verificationId, isExistingUser }

  const sendBtn = document.querySelector("#send-code-btn");
  const globalErr = document.querySelector("#register-global-error");
  const regBtn = document.querySelector("#register-btn");

  // 获取验证码
  if (sendBtn) {
    sendBtn.addEventListener("click", async () => {
      const email = form.email;
      if (!isEmail(email.value)) {
        showError(email, "请先输入正确的邮箱地址");
        return;
      }
      clearError(email);
      if (typeof cloud === "undefined") {
        if (globalErr) globalErr.textContent = "云服务未加载，请刷新页面重试";
        return;
      }
      sendBtn.disabled = true;
      sendBtn.textContent = "发送中...";
      const sent = await cloud.auth.sendOtp({ email: email.value.trim() });
      sendBtn.disabled = false;
      if (sent.error) {
        if (globalErr) globalErr.textContent = sent.error.message || "验证码发送失败，请重试";
        sendBtn.textContent = "获取验证码";
        return;
      }
      pendingOtp = {
        email: email.value.trim(),
        verificationId: sent.data.verificationId,
        isExistingUser: sent.data.isExistingUser,
      };
      if (globalErr) globalErr.textContent = "";
      // 倒计时
      let count = 60;
      sendBtn.textContent = count + "s 后重发";
      const timer = setInterval(() => {
        count--;
        if (count <= 0) {
          clearInterval(timer);
          sendBtn.textContent = "获取验证码";
          sendBtn.disabled = false;
        } else {
          sendBtn.textContent = count + "s 后重发";
        }
      }, 1000);
    });
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = form.email;
    const code = form.code;
    const pwd = form.password;
    const pwd2 = form.password2;
    let ok = true;

    if (!isEmail(email.value)) ok = showError(email, "请输入正确的邮箱地址");
    else clearError(email);

    if (isEmpty(code.value)) ok = showError(code, "请输入验证码");
    else clearError(code);

    if (pwd.value.length < 6) ok = showError(pwd, "密码至少 6 位");
    else clearError(pwd);

    if (pwd2.value !== pwd.value) ok = showError(pwd2, "两次输入的密码不一致");
    else clearError(pwd2);

    if (!ok) return;

    if (!pendingOtp || pendingOtp.email !== email.value.trim()) {
      if (globalErr) globalErr.textContent = "请先获取当前邮箱的验证码";
      return;
    }

    if (typeof cloud === "undefined") {
      if (globalErr) globalErr.textContent = "云服务未加载，请刷新页面重试";
      return;
    }

    regBtn.disabled = true;
    regBtn.textContent = "注册中...";
    if (globalErr) globalErr.textContent = "";

    const completed = await cloud.auth.verifyOtp({
      email: pendingOtp.email,
      verificationId: pendingOtp.verificationId,
      isExistingUser: pendingOtp.isExistingUser,
      token: code.value.trim(),
      password: pendingOtp.isExistingUser ? undefined : pwd.value,
    });

    if (completed.error) {
      if (globalErr) globalErr.textContent = completed.error.message || "注册失败，请重试";
      regBtn.disabled = false;
      regBtn.textContent = "注 册";
      return;
    }

    // 写入会员登记表（供管理后台查看）
    try {
      await cloud.database.from("member_registry").insert({
        email: pendingOtp.email,
        nickname: pendingOtp.email.split("@")[0],
        phone: "",
        source: "邮箱注册",
      });
    } catch (e) {
      console.warn("登记表写入失败（不影响注册）", e);
    }

    pendingOtp = null;
    alert("注册成功，请登录！");
    location.href = "login.html";
  });
}

/* 通用留言表单（联系我们 / 加盟） */
function initContactForm() {
  const form = document.querySelector("#contact-form");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.cname;
    const contact = form.ccontact;
    const msg = form.cmessage;
    let ok = true;

    if (isEmpty(name.value)) ok = showError(name, "请填写您的称呼");
    else clearError(name);

    if (isEmpty(contact.value)) ok = showError(contact, "请填写手机号或邮箱");
    else clearError(contact);

    if (isEmpty(msg.value)) ok = showError(msg, "请填写留言内容");
    else clearError(msg);

    if (ok) {
      alert("提交成功（演示），我们会尽快与您联系");
      form.reset();
    }
  });
}

/* 结算表单 */
function initCheckoutForm() {
  const form = document.querySelector("#checkout-form");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.recv_name;
    const phone = form.recv_phone;
    const addr = form.recv_addr;
    let ok = true;

    if (isEmpty(name.value)) ok = showError(name, "请填写收货人姓名");
    else clearError(name);

    if (!isPhone(phone.value)) ok = showError(phone, "请输入正确的手机号");
    else clearError(phone);

    if (isEmpty(addr.value)) ok = showError(addr, "请填写详细收货地址");
    else clearError(addr);

    if (ok) {
      alert("下单成功（演示）！感谢购买斌斌咖啡");
      localStorage.removeItem(CART_KEY);
      updateCartBadge();
    }
  });
}

/* ---------- 7. 详情页：URL 参数 + 规格选择 + 数量 ---------- */
function initDetail() {
  const wrap = document.querySelector("#detail-main");
  if (!wrap) return;

  const params = new URLSearchParams(location.search);
  const id = Number(params.get("id")) || 1;
  const product = PRODUCTS.find((p) => p.id === id) || PRODUCTS[0];

  document.querySelector("#detail-img").src = product.img;
  document.querySelector("#detail-name").textContent = product.name;
  document.querySelector("#detail-desc").textContent = product.desc;
  document.querySelector("#detail-price").textContent = "￥" + product.price.toFixed(2);

  /* 规格选择 */
  document.querySelectorAll(".option-row .opts button").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.parentElement.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  /* 加入购物车 */
  document.querySelector("#add-cart-btn").addEventListener("click", () => {
    const spec = document.querySelector(".option-row .opts button.active")?.dataset.value || "标准杯";
    const qty = Math.max(1, Number(document.querySelector("#qty-input").value) || 1);
    addToCart(product.id, qty, spec);
  });
}

/* ---------- 8. 页脚年份 ---------- */
function initYear() {
  const el = document.querySelector("#year");
  if (el) el.textContent = new Date().getFullYear();
}

/* ---------- 9. 登录状态显示（导航栏） ---------- */
function initUserState() {
  // 读取本地保存的登录信息（仅作显示用，真实会话由云端管理）
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("coffee_user"));
  } catch (e) { user = null; }

  // 找到导航栏里的"登录"链接（.nav-actions 里的最后一个 a）
  const navActions = document.querySelector(".nav-actions");
  if (!navActions) return;
  const loginLink = navActions.querySelector('a[href="login.html"]');
  if (!loginLink) return;

  if (user && user.name) {
    loginLink.textContent = "👤 " + user.name;
    loginLink.href = "#";
    loginLink.title = "退出登录";
    loginLink.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("coffee_user");
      if (typeof cloud !== "undefined") cloud.auth.signOut();
      alert("已退出登录");
      location.reload();
    });
  }
}

/* ---------- 初始化 ---------- */
document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  initCarousel();
  initFilter();
  initFaq();
  initLoginForm();
  initRegisterForm();
  initContactForm();
  initCheckoutForm();
  renderCart();
  initDetail();
  initYear();
  initUserState();
});

/**
 * 萌宠管家 - 前端主逻辑
 * 全部接口对接 SpringBoot 后端 localhost:8080
 */

const BASE_URL = 'http://localhost:8080';

// ========== 全局状态 ==========
let currentUser = JSON.parse(localStorage.getItem('user') || 'null');

// ========== 通用请求 ==========
async function apiPost(url, data) {
    try {
        const res = await fetch(BASE_URL + url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!res.ok) return { code: -1, msg: 'HTTP ' + res.status + ' ' + res.statusText };
        return await res.json();
    } catch (e) {
        return { code: -1, msg: '网络错误：' + e.message + '（请确认后端已启动在 localhost:8080）' };
    }
}

async function apiGet(url) {
    try {
        const res = await fetch(BASE_URL + url);
        if (!res.ok) return { code: -1, msg: 'HTTP ' + res.status + ' ' + res.statusText };
        return await res.json();
    } catch (e) {
        return { code: -1, msg: '网络错误：' + e.message + '（请确认后端已启动在 localhost:8080）' };
    }
}

// ========== Toast ==========
function showToast(text) {
    const t = document.getElementById('toast');
    t.textContent = text;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2500);
}

// ========== 弹窗 ==========
function openModal(name) {
    if (name !== 'login' && !currentUser) {
        showToast('请先登录后使用');
        openModal('login');
        return;
    }
    if (name === 'login' && currentUser) {
        // 已登录，显示切换账号界面
        document.getElementById('modalLoginTitle').textContent = '切换账号';
        document.getElementById('btnSubmitLogin').textContent = '登录为其他账号';
        document.getElementById('btnSwitchReg').style.display = 'none';
        document.getElementById('btnLogout').hidden = false;
    } else if (name === 'login') {
        document.getElementById('modalLoginTitle').textContent = '用户登录';
        document.getElementById('btnSubmitLogin').textContent = '登录';
        document.getElementById('btnSwitchReg').style.display = '';
        document.getElementById('btnLogout').hidden = true;
        isRegMode = false;
        document.getElementById('regFields').style.display = 'none';
        document.getElementById('btnSubmitLogin').onclick = doLogin;
    }
    document.getElementById('modalOverlay').classList.add('show');
    const modal = document.getElementById('modal-' + name);
    if (modal) modal.classList.add('show');
    document.querySelectorAll('.msg').forEach(el => { el.textContent = ''; el.className = 'msg'; });
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('show');
    document.querySelectorAll('.modal').forEach(m => m.classList.remove('show'));
}

// ========== 登录/注册切换 ==========
let isRegMode = false;
function toggleReg() {
    isRegMode = !isRegMode;
    document.getElementById('modalLoginTitle').textContent = isRegMode ? '用户注册' : '用户登录';
    document.getElementById('btnSubmitLogin').textContent = isRegMode ? '注册' : '登录';
    document.getElementById('btnSwitchReg').textContent = isRegMode ? '已有账号？去登录' : '没有账号？去注册';
    document.getElementById('regFields').style.display = isRegMode ? 'block' : 'none';
    document.getElementById('btnSubmitLogin').onclick = isRegMode ? doRegister : doLogin;
}

// ========== 1. 登录 ==========
async function doLogin() {
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    if (!username || !password) { showToast('请输入用户名和密码'); return; }
    const r = await apiPost('/user/login', { username, password });
    showMsg('loginMsg', r);
    if (r.code === 200) {
        currentUser = r.data;
        localStorage.setItem('user', JSON.stringify(r.data));
        updateHeader();
        closeModal();
        showToast('登录成功，欢迎 ' + (r.data.nickname || r.data.username));
        loadMyPets();
    }
}

// ========== 2. 注册 ==========
async function doRegister() {
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    const nickname = document.getElementById('regNickname').value.trim() || username;
    const phone = document.getElementById('regPhone').value.trim();
    if (!username || !password) { showToast('请输入用户名和密码'); return; }
    const r = await apiPost('/user/register', { username, password, nickname, phone });
    showMsg('loginMsg', r);
    if (r.code === 200) {
        showToast('注册成功，请登录');
        toggleReg();
    }
}

// ========== 3. 添加宠物 ==========
async function doAddPet() {
    if (!currentUser) { showToast('请先登录'); return; }
    const name = document.getElementById('petName').value.trim();
    const type = document.getElementById('petType').value;
    const age = parseInt(document.getElementById('petAge').value);
    const sex = document.getElementById('petSex').value;
    if (!name) { showToast('请输入宠物名称'); return; }

    // 处理头像上传
    let avatarUrl = '';
    const avatarFile = document.getElementById('petAvatar').files[0];
    if (avatarFile) {
        const formData = new FormData();
        formData.append('file', avatarFile);
        try {
            const res = await fetch(BASE_URL + '/upload/img', { method: 'POST', body: formData });
            const data = await res.json();
            if (data.code === 200) {
                avatarUrl = data.data || '';
            }
        } catch (e) {
            console.warn('头像上传失败:', e);
        }
    }

    const r = await apiPost('/pet/add', { userId: currentUser.id, name, type, age, sex, avatarUrl });
    showMsg('petMsg', r);
    if (r.code === 200) {
        showToast('宠物档案保存成功');
        loadMyPets();
        setTimeout(closeModal, 800);
    }
}

// 预览头像
function previewAvatar(input) {
    const preview = document.getElementById('avatarPreview');
    const file = input.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = '<img src="' + e.target.result + '" alt="头像预览">';
        };
        reader.readAsDataURL(file);
    }
}

// ========== 4. 宠物列表 ==========
async function loadMyPets() {
    if (!currentUser) return;
    const r = await apiGet('/pet/list?userId=' + currentUser.id);
    const container = document.getElementById('myPets');
    if (r.code === 200 && r.data && r.data.length > 0) {
        const icons = { '猫': '🐱', '狗': '🐶', '兔子': '🐰', '其他': '🐾' };
        container.innerHTML = r.data.map(p => `
            <div class="pet-card">
                <div class="pet-avatar">${p.avatarUrl ? '<img src="' + p.avatarUrl + '" alt="' + p.name + '">' : (icons[p.type] || '🐾')}</div>
                <div class="pet-name">${p.name}</div>
                <div class="pet-detail">${p.type} · ${p.age}个月 · ${p.sex}</div>
            </div>
        `).join('');
    } else {
        container.innerHTML = `<div class="empty-state">
            <div class="empty-icon">🐶</div>
            <p class="empty-tip">还没有宠物档案</p>
            <button class="btn-primary" style="margin-top:12px" onclick="openModal('petAdd')">+ 添加第一只宠物</button>
        </div>`;
    }
}

// ========== 5. 健康记录 ==========
async function doHealth() {
    const petId = parseInt(document.getElementById('healthPetId').value);
    const content = document.getElementById('healthContent').value.trim();
    if (!content || !petId) { showToast('请填写完整信息'); return; }
    const r = await apiPost('/record/health', { petId, content });
    showMsg('healthMsg', r);
    if (r.code === 200) { showToast('健康记录已保存'); setTimeout(closeModal, 800); }
}

// ========== 6. 喂养提醒 ==========
async function doFeed() {
    const petId = parseInt(document.getElementById('feedPetId').value);
    const feedTime = document.getElementById('feedTime').value.trim();
    const food = document.getElementById('feedFood').value.trim();
    const remark = document.getElementById('feedRemark').value.trim();
    if (!petId || !feedTime || !food) { showToast('请填写完整信息'); return; }
    const r = await apiPost('/record/feed', { petId, feedTime, food, remark });
    showMsg('feedMsg', r);
    if (r.code === 200) { showToast('喂养提醒设置成功'); setTimeout(closeModal, 800); }
}

// ========== 7. 消费记账 ==========
async function doCost() {
    if (!currentUser) { showToast('请先登录'); return; }
    const type = document.getElementById('costType').value;
    const money = parseFloat(document.getElementById('costMoney').value);
    if (!money) { showToast('请输入金额'); return; }
    const r = await apiPost('/record/cost', { userId: currentUser.id, type, money });
    showMsg('costMsg', r);
    if (r.code === 200) { showToast(r.msg); setTimeout(closeModal, 800); }
}

// ========== 8. 图片上传 ==========
async function doUpload() {
    const fileInput = document.getElementById('fileInput');
    const file = fileInput.files[0];
    if (!file) return;
    document.getElementById('uploadText').textContent = '上传中: ' + file.name;
    const formData = new FormData();
    formData.append('file', file);
    try {
        const res = await fetch(BASE_URL + '/upload/img', { method: 'POST', body: formData });
        const data = await res.json();
        showMsg('uploadMsg', data);
        document.getElementById('uploadText').textContent = data.code === 200 ? '✅ 上传成功!' : '❌ 上传失败';
        if (data.code === 200) showToast('图片上传成功');
    } catch (e) {
        showMsg('uploadMsg', { code: -1, msg: '上传错误: ' + e.message });
        document.getElementById('uploadText').textContent = '❌ 上传失败';
    }
}

// ========== 9. 用户反馈 ==========
function submitFeedback() {
    const email = document.getElementById('feedbackEmail').value.trim();
    const content = document.getElementById('feedbackContent').value.trim();
    if (!content) { showToast('请输入反馈内容'); return; }
    // 可对接后端反馈接口（暂无，本地提示）
    showToast('感谢您的反馈！我们会认真阅读每一条建议');
    document.getElementById('feedbackContent').value = '';
    document.getElementById('feedbackEmail').value = '';
    const el = document.getElementById('feedbackMsg');
    el.textContent = '✅ 反馈已提交，感谢您的宝贵意见！';
    el.className = 'msg success';
}

// ========== 辅助 ==========
function showMsg(id, data) {
    const el = document.getElementById(id);
    el.textContent = data.msg || JSON.stringify(data);
    el.className = 'msg ' + (data.code === 200 ? 'success' : 'error');
}

function updateHeader() {
    if (currentUser) {
        document.querySelector('.btn-download-sm').style.display = 'none';
        const ui = document.getElementById('userInfo');
        ui.style.display = 'inline';
        ui.textContent = '👤 ' + (currentUser.nickname || currentUser.username) + ' ▾';
        ui.onclick = function() { openModal('login'); };
        ui.style.cursor = 'pointer';
        const sub = document.getElementById('myPetsSubtitle');
        if (sub) sub.textContent = '查看和管理您的宠物档案';
    }
}

function doLogout() {
    currentUser = null;
    localStorage.removeItem('user');
    location.reload();
}

function showProductDetail(type) {
    if (!currentUser) {
        openModal('login');
        return;
    }
    showToast('繁育管理系统详情页');
}

// ========== 滚动导航高亮 ==========
function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

const sections = ['hero', 'products', 'features', 'news', 'feedback'];
const navLinks = document.querySelectorAll('.nav a');

window.addEventListener('scroll', () => {
    const header = document.getElementById('header');
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }

    let current = 'hero';
    sections.forEach(id => {
        const el = document.getElementById(id);
        if (el && window.scrollY >= el.offsetTop - 100) {
            current = id;
        }
    });
    navLinks.forEach(a => {
        const isActive = a.getAttribute('href') === '#' + current;
        a.classList.toggle('active', isActive);
    });
});

// ========== 初始化（等待 DOM 就绪） ==========
document.addEventListener('DOMContentLoaded', () => {
    if (currentUser) {
        updateHeader();
        loadMyPets();
    }
    const btnLogin = document.getElementById('btnSubmitLogin');
    if (btnLogin) btnLogin.onclick = doLogin;
    const overlay = document.getElementById('modalOverlay');
    if (overlay) overlay.addEventListener('click', closeModal);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

    // ========== 滚动入场动画 ==========
    (function initScrollReveal() {
        const selectors = [
            '.section-header',
            '.product-card',
            '.feature-item',
            '.quick-card',
            '.news-item',
            '.feedback-box',
            '.pet-card'
        ];
        document.querySelectorAll(selectors.join(',')).forEach((el, i) => {
            el.classList.add('reveal', 'reveal-up');
            const siblings = el.parentElement.querySelectorAll('.' + el.classList[0]);
            const idx = Array.from(siblings).indexOf(el);
            if (siblings.length > 1) {
                el.style.transitionDelay = (idx * 0.08) + 's';
            }
        });

        document.querySelectorAll(
            '.btn-hero-primary, .btn-hero-secondary, .btn-primary, .btn-outline, .btn-download-sm'
        ).forEach(el => el.classList.add('btn-shine'));

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -30px 0px'
        });

        document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

        const petContainer = document.getElementById('myPets');
        if (petContainer) {
            new MutationObserver(() => {
                petContainer.querySelectorAll('.pet-card').forEach(card => {
                    if (!card.classList.contains('reveal')) {
                        card.classList.add('reveal', 'reveal-up', 'revealed');
                    }
                });
                petContainer.querySelectorAll('.btn-primary').forEach(b => b.classList.add('btn-shine'));
            }).observe(petContainer, { childList: true });
        }
    })();
});

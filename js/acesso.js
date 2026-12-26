'use strict';
/* página de acesso. Sem banco ligado ela é uma demonstração; com os dois dados do Supabase no config.js, confere e-mail e senha de verdade */
const CFG = {
  nome: 'Jessica',
  frase: 'Estratégia e resultado',
  foto: '',
  supabaseUrl: '',
  supabaseChave: '',
  ...((typeof window !== 'undefined' && window.JS_CONFIG) || {}),
};
const horaDoDia = () => {
  const h = new Date().getHours();
  return h >= 5 && h < 12 ? 'Bom dia' : h >= 12 && h < 18 ? 'Boa tarde' : 'Boa noite';
};
const saudacao = () => horaDoDia() + (CFG.nome ? ', ' + CFG.nome : '');
const emailOk = (s) => /^\S+@\S+\.\S{2,}$/.test(s.trim());

/* rios de ouro que correm até o semáforo da porta */
class Porta {
  constructor(cv) {
    this.cv = cv;
    this.c = cv.getContext('2d');
    this.r = 0;
    this.vel = this.v2 = 1;
    this.mx = this.my = this.ax = this.ay = 0.5;
    this.lz = this.luz = 0;
    this.ab = reduz ? 0 : -1;
    const p = cv.parentElement;
    this.f = Array.from({ length: 7 }, (_, i) => ({
      i,
      p: Array.from({ length: 5 + (i % 3) }, (_, k) => ({
        t: (k + Math.random() * 0.8) / (5 + (i % 3)),
        o: 0.15 + 0.7 * ((k * 0.618 + i * 0.31) % 1),
        v: 0.7 + Math.random() * 0.6,
      })),
    }));
    new ResizeObserver(() => this.mede()).observe(p);
    document.addEventListener('visibilitychange', () => this.anda());
    p.addEventListener('pointermove', (e) => {
      const b = cv.getBoundingClientRect();
      this.ax = (e.clientX - b.left) / b.width;
      this.ay = (e.clientY - b.top) / b.height;
      this.luz = 1;
      if (reduz) this.anda();
    });
    p.addEventListener('pointerleave', () => {
      this.ax = this.ay = 0.5;
      this.luz = 0;
      if (reduz) this.anda();
    });
  }
  mede() {
    const p = this.cv.parentElement,
      W = p.clientWidth,
      H = p.clientHeight,
      d = Math.min(2, devicePixelRatio || 1);
    if (!W || !H) return;
    this.W = W;
    this.H = H;
    this.d = d;
    this.V = getComputedStyle($('#porta')).getPropertyValue('--deitada').trim() === '1';
    this.cv.width = Math.round(W * d);
    this.cv.height = Math.round(H * d);
    this.anda();
  }
  liga() {
    this.on = true;
    this.ult = 0;
    if (!reduz) this.ab = -1;
    this.anda();
  }
  para() {
    this.on = false;
    cancelAnimationFrame(this.q);
    this.q = 0;
  }
  anda() {
    if (!this.q && this.on && this.W && !document.hidden)
      this.q = requestAnimationFrame((t) => {
        this.q = 0;
        this.pinta(t);
        if (!reduz) this.anda();
      });
  }
  corre() {
    this.vel = 8;
    setTimeout(() => (this.vel = 1), 1000);
  }
  pinta(t) {
    const c = this.c,
      { W, H, V } = this,
      dt = Math.min(0.05, (t - (this.ult || t)) / 1000),
      O = '216 175 106',
      F = reduz ? 1 : 0.07;
    this.ult = t;
    this.r += dt;
    this.v2 += (this.vel - this.v2) * 0.12;
    this.mx += (this.ax - this.mx) * F;
    this.my += (this.ay - this.my) * F;
    this.lz += (this.luz - this.lz) * (reduz ? 1 : 0.09);
    c.setTransform(this.d, 0, 0, this.d, 0, 0);
    c.clearRect(0, 0, W, H);
    const U = V ? H : W,
      L = V ? W : H,
      x = this.mx * W,
      y = this.my * H;
    if (this.lz > 0.01) {
      const g = c.createRadialGradient(x, y, 0, x, y, Math.max(W, H) * 0.4);
      g.addColorStop(0, `rgb(${O} / ${0.24 * this.lz})`);
      g.addColorStop(1, `rgb(${O} / 0)`);
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
    }
    let fr = 1e9;
    if (this.ab === -1) this.ab = t;
    if (this.ab) {
      const p = (t - this.ab) / 1700;
      if (p >= 1) this.ab = 0;
      else fr = U * suave(lim(p, 0, 1)) * 1.05;
    }
    c.save();
    if (fr < 1e9) {
      c.beginPath();
      V ? c.rect(0, 0, W, fr) : c.rect(0, 0, fr, H);
      c.clip();
    }
    const n = this.f.length,
      G = V ? 82 : 96,
      e0 = V ? 30 : 50,
      s = (V ? this.mx : this.my) - 0.5;
    for (const f of this.f) {
      const k = f.i / (n - 1),
        e = e0 * (1 + 0.7 * Math.sin(f.i * 2.1)),
        a = (k * 1.1 - 0.05) * L + Math.sin(this.r * 0.35 + f.i * 1.7) * L * 0.022 + s * L * 0.1 * (1 - Math.abs(k - 0.5)),
        b = L / 2 - G / 2 + (f.i * G) / n,
        fx = [-20, a - e / 2, a + e / 2, U + 4, b, b + G / n + 0.4];
      Fluxo.prototype.faixa.call(this, fx);
      const g = V ? c.createLinearGradient(0, 0, 0, U) : c.createLinearGradient(0, 0, U, 0);
      g.addColorStop(0, `rgb(${O} / .04)`);
      g.addColorStop(0.55, `rgb(${O} / ${0.12 + 0.05 * (f.i % 3)})`);
      g.addColorStop(1, `rgb(${O} / ${0.5 + 0.1 * (f.i % 3)})`);
      c.fillStyle = g;
      c.fill();
      for (const p of f.p) {
        if (!reduz) {
          p.t += dt * p.v * 0.085 * this.v2;
          if (p.t > 1) p.t -= 1;
        }
        const q = (u) => {
            const m = (fx[0] + fx[3]) / 2,
              X = bez(fx[0], m, m, fx[3], u),
              A = fx[1] + (fx[2] - fx[1]) * p.o,
              B = fx[4] + (fx[5] - fx[4]) * p.o,
              Y = bez(A, A, B, B, u);
            return V ? [Y, X] : [X, Y];
          },
          al = lim((p.t - 0.06) * 2.1, 0.0, 1),
          [X, Y] = q(p.t);
        if (this.v2 > 1.6) {
          const [X2, Y2] = q(Math.max(0, p.t - 0.012 * this.v2));
          c.strokeStyle = `rgb(255 235 199 / ${0.55 * al})`;
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(X2, Y2);
          c.lineTo(X, Y);
          c.stroke();
        }
        c.fillStyle = `rgb(255 235 199 / ${al * 0.95})`;
        c.beginPath();
        c.arc(X, Y, V ? 2.1 : 2.7, 0, 7);
        c.fill();
      }
    }
    c.restore();
  }
}

const Acesso = {
  modo: 'entrar',
  real: () => !!(CFG.supabaseUrl && CFG.supabaseChave),
  /* a senha nunca é guardada. Só a chave de renovação da sessão, e só se ela pedir para continuar conectada fica depois de fechar o navegador */
  guarda(v, fica) {
    for (const s of ['localStorage', 'sessionStorage'])
      try {
        window[s].removeItem('js-sessao');
      } catch {}
    if (v)
      try {
        window[fica ? 'localStorage' : 'sessionStorage'].setItem('js-sessao', JSON.stringify(v));
      } catch {}
  },
  le() {
    for (const s of ['sessionStorage', 'localStorage'])
      try {
        const v = JSON.parse(window[s].getItem('js-sessao'));
        if (v) return { ...v, fica: s === 'localStorage' };
      } catch {}
    return null;
  },
  async chama(rota, corpo, { metodo = 'POST', token } = {}) {
    let r;
    try {
      r = await fetch(CFG.supabaseUrl.replace(/\/+$/, '') + '/auth/v1/' + rota, {
        method: metodo,
        headers: { apikey: CFG.supabaseChave, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
        body: corpo ? JSON.stringify(corpo) : undefined,
      });
    } catch {
      throw { rede: true };
    }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw { status: r.status, codigo: String(j.error_code || j.code || j.error || '') };
    return j;
  },
  frase(e) {
    const c = e?.codigo || '';
    return e?.rede
      ? 'Não consegui falar com o servidor. Confira a internet e tente de novo.'
      : e?.status === 429 || /rate_limit/.test(c)
        ? 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.'
        : /email_not_confirmed/.test(c)
          ? 'Falta abrir o convite que chegou no seu e-mail.'
          : /same_password/.test(c)
            ? 'Escolha uma senha diferente da anterior.'
            : /weak_password/.test(c)
              ? 'Essa senha é fraca. Misture letras, números e símbolos.'
              : /invalid_credentials|invalid_grant/.test(c) || e?.status === 400
                ? 'E-mail ou senha não conferem.'
                : this.modo === 'nova'
                  ? 'O link venceu. Peça outro em “Esqueci a senha”.'
                  : 'Algo falhou ao entrar. Tente de novo em instantes.';
  },

  inicia() {
    let h;
    try {
      h = new URLSearchParams(location.hash.slice(1));
    } catch {
      h = new URLSearchParams();
    }
    const limpa = () => {
      try {
        history.replaceState(null, '', location.pathname + location.search);
      } catch {}
    };
    /* chegou por convite ou por "esqueci a senha": cria a senha aqui */
    if (this.real() && h.get('access_token') && /invite|recovery/.test(h.get('type') || '')) {
      this.token = h.get('access_token');
      limpa();
      this.mostra();
      return this.muda('nova');
    }
    if (h.get('error_description')) {
      limpa();
      this.mostra();
      return this.erro('Este link venceu ou já foi usado. Peça outro em “Esqueci a senha”.');
    }
    const s = this.le();
    if (this.real() && s?.refresh_token) {
      this.mostra();
      this.ocupa('Entrando');
      return this.chama('token?grant_type=refresh_token', { refresh_token: s.refresh_token })
        .then((j) => {
          this.abriu(j, s.fica);
          this.ocupa('');
          this.passa(true);
        })
        .catch((e) => {
          if (!e?.rede) this.guarda(null);
          this.ocupa('');
          if (e?.rede) this.erro(this.frase(e));
        });
    }
    if (!this.real() && s?.demo) return this.passa(true);
    this.mostra();
  },
  monta(entra) {
    if (this.porta) return;
    this.entra = entra;
    const f = $('#ptFt');
    $('#ptFr').textContent = CFG.frase || '';
    if (CFG.foto) {
      f.src = CFG.foto;
      f.alt = '';
      f.hidden = false;
      f.onerror = () => (f.hidden = true);
    }
    $$('.eu b').forEach((e) => (e.textContent = CFG.nome || 'Conta'));
    $$('.eu>i').forEach((e) => (e.textContent = (CFG.nome || 'J')[0]));
    this.porta = new Porta($('#ptC'));
    $('#ptF').addEventListener('submit', (e) => {
      e.preventDefault();
      this.envia();
    });
    $('#ptF').addEventListener('input', () => this.luzes());
    $('#ptO').onclick = () => {
      const p = $('#ptP'),
        v = p.type === 'password';
      p.type = v ? 'text' : 'password';
      $('#ptO').setAttribute('aria-pressed', v);
      $('#ptO').setAttribute('aria-label', v ? 'Esconder a senha' : 'Mostrar a senha');
    };
    $('#ptR').onclick = () => this.esqueci();
    $('#ptV').onclick = () => this.passa();
    this.muda('entrar');
  },
  manchete() {
    const n = manchetes()[0],
      a = $('#ptN'),
      u = n && linkOk(n.url);
    a.hidden = !u;
    if (u) {
      $('strong', a).textContent = n.t;
      $('em', a).textContent = `${n.fonte ? n.fonte + ', ' : ''}${diaDe(n.dt)}`;
      a.href = u;
    }
  },
  mostra() {
    document.body.classList.add('fora');
    $('#porta').hidden = false;
    document.title = 'Entrar, Sistema da JS';
    $('#ptT').textContent = saudacao();
    this.manchete();
    this.porta.mede();
    this.porta.liga();
    this.luzes();
  },
  muda(m) {
    this.modo = m;
    const nova = m === 'nova',
      p = $('#ptP');
    this.erro('');
    $('#ptEm').hidden = nova;
    $('#ptS').textContent = nova ? 'Crie a sua senha para abrir o escritório.' : 'Entre para abrir o escritório.';
    $('#ptPl').textContent = nova ? 'Senha nova, com 8 letras ou mais' : 'Senha';
    p.value = '';
    p.autocomplete = nova ? 'new-password' : 'current-password';
    $('#ptOp').hidden = nova;
    $('#ptD').hidden = this.real();
    this.ocupa('');
    this.luzes();
  },
  /* o semáforo da porta: vermelho vazio, amarelo com o e-mail certo, verde com a senha */
  luzes() {
    const nova = this.modo === 'nova',
      e = nova || emailOk($('#ptE').value),
      p = $('#ptP').value.length >= (nova ? 8 : 1);
    this.acende(e && p ? 2 : e ? 1 : 0);
  },
  acende(n) {
    $$('.farol i').forEach((l, i) => l.classList.toggle('on', i === n));
  },
  erro(m, bom) {
    const x = $('#ptX');
    x.textContent = m || '';
    x.hidden = !m;
    x.classList.toggle('bom', !!bom);
    if (m && !bom && !reduz)
      $('.farol').animate(
        [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '6px 0' }, { translate: '-4px 0' }, { translate: '0 0' }],
        { duration: 360 },
      );
  },
  ocupa(t) {
    const b = $('#ptB');
    b.disabled = !!t;
    b.textContent = t || (this.modo === 'nova' ? 'Salvar e entrar' : 'Entrar');
  },
  abriu(j, fica) {
    this.sessao = { token: j.access_token, quem: j.user?.email || '' };
    this.guarda({ refresh_token: j.refresh_token }, fica);
    clearTimeout(this.rn);
    /* renova antes de vencer, sempre com a chave mais nova, porque outra aba pode ter renovado primeiro */ this.rn = setTimeout(
      () =>
        this.chama('token?grant_type=refresh_token', { refresh_token: this.le()?.refresh_token || j.refresh_token })
          .then((x) => this.abriu(x, fica))
          .catch(() => {}),
      Math.max(30, (j.expires_in || 3600) - 120) * 1000,
    );
  },
  async envia() {
    const e = $('#ptE'),
      p = $('#ptP'),
      nova = this.modo === 'nova';
    if ($('#ptB').disabled) return;
    this.erro('');
    if (!nova && !emailOk(e.value)) {
      this.erro('Escreva o e-mail completo, com @.');
      return e.focus();
    }
    if (p.value.length < (nova ? 8 : 1)) {
      this.erro(nova ? 'A senha precisa de 8 letras ou mais.' : 'Escreva a senha.');
      return p.focus();
    }
    if (!this.real()) return this.passa();
    this.ocupa(nova ? 'Salvando' : 'Entrando');
    try {
      if (nova) {
        const u = await this.chama('user', { password: p.value }, { metodo: 'PUT', token: this.token });
        this.abriu(await this.chama('token?grant_type=password', { email: u.email, password: p.value }), true);
      } else this.abriu(await this.chama('token?grant_type=password', { email: e.value.trim(), password: p.value }), $('#ptM').checked);
      this.passa();
    } catch (x) {
      this.ocupa('');
      this.erro(this.frase(x));
      this.acende(0);
      p.select();
    }
  },
  async esqueci() {
    const e = $('#ptE');
    if (!this.real())
      return this.erro('Aqui é uma demonstração, então não há senha para recuperar. Com o login ligado, o link chega por e-mail.', true);
    if (!emailOk(e.value)) {
      this.erro('Escreva o seu e-mail primeiro.');
      return e.focus();
    }
    try {
      await this.chama('recover?redirect_to=' + encodeURIComponent(location.origin + location.pathname), { email: e.value.trim() });
      this.erro('Se este e-mail tiver acesso, o link para criar outra senha chega em alguns minutos.', true);
    } catch (x) {
      this.erro(this.frase(x));
    }
  },

  /* entrou: a luz verde abre num círculo até virar o painel */
  passa(seco) {
    if (this.indo) return;
    if (!this.real()) this.guarda({ demo: true });
    const vira = () => {
      document.body.classList.remove('fora');
      $('#porta').hidden = true;
      $('#porta').classList.remove('indo');
      this.porta.para();
      $('#ptP').value = '';
      $('#ptP').type = 'password';
      $('#ptO').setAttribute('aria-pressed', 'false');
      this.muda('entrar');
      scrollTo(0, 0);
      this.entra();
    };
    if (seco || reduz || document.hidden) return vira();
    this.indo = true;
    this.acende(2);
    this.porta.corre();
    $('#porta').classList.add('indo');
    setTimeout(() => {
      this.indo = false;
      if (!document.startViewTransition) return vira();
      const b = $('.farol .g').getBoundingClientRect(),
        x = b.left + b.width / 2,
        y = b.top + b.height / 2,
        R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      document
        .startViewTransition(vira)
        .ready.then(() =>
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] },
            { duration: 780, easing: 'cubic-bezier(.5,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
          ),
        )
        .catch(() => {});
    }, 640);
  },
  sai() {
    if (this.sessao) this.chama('logout?scope=local', null, { token: this.sessao.token }).catch(() => {});
    clearTimeout(this.rn);
    this.sessao = null;
    this.guarda(null);
    const vira = () => {
      for (const d of dlgs()) {
        d.classList.remove('on');
        d.close();
      }
      Avisos.lugar();
      TELAS[atual]?.sai?.();
      atual = '';
      $('#tela').innerHTML = '';
      this.muda('entrar');
      this.mostra();
      scrollTo(0, 0);
      if (!cel()) $('#ptE').focus({ preventScroll: true });
    };
    document.startViewTransition && !reduz && !document.hidden ? document.startViewTransition(vira) : vira();
  },
};

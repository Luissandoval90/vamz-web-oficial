type Body3D = {
  el: HTMLElement;
  p: number[];
  v: number[];
  tilt: number;
  seed: number;
  release: number;
};
const stiffness = [120, 120, 140, 160, 160, 120, 170, 90, 110],
  damping = [17, 17, 20, 18, 18, 15, 21, 19, 20];
function path(rx: number, ry: number) {
  const root = (x: number) => Math.sign(x) * Math.sqrt(Math.abs(x));
  let length = 0;
  const points = Array.from({ length: 721 }, (_, i) => {
    const a = (i * Math.PI) / 360;
    return { x: rx * root(Math.cos(a)), y: ry * root(Math.sin(a)), d: 0 };
  });
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i];
    length += Math.hypot(b.x - a.x, b.y - a.y);
    b.d = length;
  }
  return (phase: number) => {
    const d = (phase - Math.floor(phase)) * length;
    let l = 0,
      r = 720;
    while (r - l > 1) {
      const m = (l + r) >> 1;
      if (points[m].d < d) l = m;
      else r = m;
    }
    const a = points[l],
      b = points[r],
      t = (d - a.d) / (b.d - a.d);
    return [a.x + t * (b.x - a.x), a.y + t * (b.y - a.y)];
  };
}
export function runOrbit(stage: HTMLElement, toast: (s: string) => void) {
  const room = stage.parentElement!,
    tip = room.querySelector<HTMLElement>(".orb-tip")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let W = 0,
    H = 0,
    w = 0,
    h = 0,
    ring = path(1, 1),
    small = false;
  function measure() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    small = W < 760;
    w = Math.min(212, W * (small ? 0.15 : 0.11), H * (small ? 0.105 : 0.16));
    h = w * 1.327;
    stage.style.setProperty("--w", w + "px");
    ring = path(W * 0.5 - w * 0.77, H * 0.5 - h * 0.65);
  }
  measure();
  const resize = new ResizeObserver(measure);
  resize.observe(stage);
  const start = performance.now();
  let books: Body3D[] = [],
    phase = 0,
    spin = 0,
    last = start,
    frame = 0,
    visible = true,
    focusTime = 0,
    prev = "",
    mode = "",
    mx = -1,
    my = -1,
    hover: HTMLElement | null = null;
  let drag: {
    book?: Body3D;
    x: number;
    y: number;
    startX: number;
    startY: number;
    vx: number;
    vy: number;
    time: number;
    id: number;
    moved: boolean;
  } | null = null;
  function sync() {
    books = Array.from(
      stage.querySelectorAll<HTMLElement>(".orb-book"),
      (el, i) =>
        books.find((b) => b.el === el) ?? {
          el,
          p: [W / 2, H / 2, 0, 0, 0, 0, 0.15, 0, 0],
          v: Array(9).fill(0),
          tilt: [-16, 12, -8, 15, -13, 9, -18, 11, -6, 17, -12, 7][i % 12],
          seed: Math.sin(i * 91.7) * 0.5 + 0.5,
          release: start + 250 + i * 70,
        },
    );
    if (mode !== stage.dataset.mode) {
      mode = stage.dataset.mode || "";
      for (const b of books) {
        b.v[2] = 300;
        b.v[5] = b.tilt * 13;
      }
    }
    const id = stage.dataset.focus || "";
    if (prev !== id) {
      focusTime = performance.now();
      prev = id;
    }
    if (
      id ||
      !hover?.isConnected ||
      hover.hidden ||
      hover.dataset.active !== "true"
    )
      hide();
  }
  sync();
  const mutation = new MutationObserver(sync);
  mutation.observe(stage, {
    childList: true,
    attributes: true,
    attributeFilter: ["data-focus", "data-mode", "data-active"],
    subtree: true,
  });
  function tick(now: number) {
    const dt = Math.min(0.033, (now - last) / 1000),
      still = reduced.matches,
      t = still ? 0 : now / 1000;
    last = now;
    const grid = mode === "grid",
      active = books.filter((b) => b.el.dataset.active === "true"),
      n = active.length;
    if (!grid && !prev && !still && !hover && !drag)
      phase += ((0.035 + spin * 60) * dt) / (Math.PI * 2);
    spin *= Math.pow(0.93, dt * 60);
    const dx = mx < 0 || still ? 0 : mx / W - 0.5,
      dy = my < 0 || still ? 0 : my / H - 0.5;
    const cols = small ? 3 : 6,
      rows = Math.ceil(n / cols),
      cell = Math.min(
        (H - (small ? 90 : 120)) / rows,
        (W / cols) * 1.26,
        h * 1.8,
      );
    books.forEach((b, i) => {
      const { el, p, v, seed, tilt } = b,
        k = active.indexOf(b),
        hot = hover === el && !drag,
        selected = prev === el.dataset.id;
      if (!still && now < b.release && !prev) return;
      if (k < 0 && !selected && p[7] < 0.001) {
        el.style.opacity = "0";
        return;
      }
      const [a, c] = ring(phase + k / Math.max(n, 1)),
        depth = 0.6 + seed * 0.8;
      let x = W / 2 + a,
        y = H / 2 + c,
        z = hot ? 70 : 0,
        rx = -16 * dy,
        ry = 22 * dx + (seed - 0.5) * 27,
        rz = tilt * (hot ? 0.45 : 1),
        s = hot ? 1.07 : 1,
        o = 1,
        open = hot ? 0.06 : 0;
      if (selected) {
        s =
          Math.min(
            W * (small ? 0.31 : 0.208),
            (H * (small ? 0.29 : 0.52)) / 1.327,
          ) / w;
        x = small ? W / 2 + w * s * 0.43 : W * 0.327;
        y = small ? H * 0.235 : H * 0.5;
        z = 35;
        rx = 0;
        ry = -8 + dx * 6;
        rz = 0;
        open =
          stage.dataset.closed === "true"
            ? 0.035
            : still || now - focusTime > 650
              ? 0.92
              : 0;
      } else if (prev || k < 0) {
        x += prev ? a * 1.25 : 0;
        y = prev ? y + c * 1.25 : H + h * 1.2;
        o = 0;
        rz = tilt * 4;
      } else if (grid) {
        const count = Math.min(cols, n - Math.floor(k / cols) * cols);
        x =
          W / 2 +
          ((k % cols) - (count - 1) / 2) * Math.min(W / cols, cell * 1.05) -
          dx * 5;
        y =
          (small ? 45 : 60) +
          H / 2 +
          (Math.floor(k / cols) - (rows - 1) / 2) * cell -
          dy * 4;
        s = Math.min((cell * 0.8) / h, 1.5) * (hot ? 1.09 : 1);
        rz = 0;
        ry = hot ? dx * 12 : -5;
        rx = 0;
      } else {
        x -= dx * depth * (small ? 4 : 20);
        y -= dy * depth * 12;
        if (!small) s *= 1 - 0.2 * Math.max(0, 1 - Math.abs(a) / (0.33 * W));
        if (!still) {
          y += Math.sin(t * 0.7 + i * 1.7) * 4;
          rz += Math.sin(t * 0.53 + i) * 3;
        }
        const d = Math.hypot(x - mx, y - my);
        if (mx >= 0 && d < w * 1.25 && d > 0 && !hot && !still) {
          const f = ((1 - d / (w * 1.25)) * 0.21 * w) / d;
          x += (x - mx) * f;
          y += (y - my) * f;
        }
      }
      if (drag?.book === b && drag.moved) {
        p.splice(
          0,
          9,
          drag.x,
          drag.y,
          110,
          -drag.vy * 3,
          drag.vx * 3,
          tilt + drag.vx * 2.2,
          1.1,
          1,
          0,
        );
        v.fill(0);
      } else {
        const goal = [x, y, z, rx, ry, rz, s, o, open];
        for (let j = 0; j < 9; j++) {
          if (still) {
            p[j] = goal[j];
            v[j] = 0;
            continue;
          }
          for (let step = 0; step < 4; step++) {
            v[j] +=
              (((goal[j] - p[j]) * stiffness[j] - v[j] * damping[j]) * dt) / 4;
            p[j] += (v[j] * dt) / 4;
          }
        }
      }
      el.style.transform =
        "translate3d(" +
        (p[0] - w / 2) +
        "px," +
        (p[1] - h / 2) +
        "px," +
        p[2] +
        "px) rotateZ(" +
        p[5] +
        "deg) rotateX(" +
        p[3] +
        "deg) rotateY(" +
        p[4] +
        "deg) scale(" +
        p[6] +
        ")";
      el.style.opacity = String(Math.max(0, Math.min(1, p[7])));
      el.style.zIndex = String(10 + Math.round(p[2]));
      el.style.setProperty("--open", -158 * p[8] + "deg");
      el.style.setProperty("--glint", 50 + p[4] * 2 + "%");
      el.style.setProperty("--lift", Math.max(0, p[2] * 0.22) + "px");
    });
    frame = requestAnimationFrame(tick);
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting === visible) return;
    visible = entry.isIntersecting;
    if (visible) frame = requestAnimationFrame(tick);
    else cancelAnimationFrame(frame);
  });
  observer.observe(room);
  frame = requestAnimationFrame(tick);
  const controller = new AbortController(),
    opts = { signal: controller.signal };
  function hide() {
    hover = null;
    tip.hidden = true;
  }
  function point(e: PointerEvent) {
    const r = stage.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }
  stage.addEventListener(
    "pointerdown",
    (e) => {
      if (prev || !e.isPrimary || e.button !== 0) return;
      const [x, y] = point(e),
        book = books.find((b) => b.el.contains(e.target as Node));
      drag = {
        book,
        x,
        y,
        startX: x,
        startY: y,
        vx: 0,
        vy: 0,
        time: e.timeStamp,
        id: e.pointerId,
        moved: false,
      };
      (book?.el || stage).setPointerCapture(e.pointerId);
      hide();
    },
    opts,
  );
  room.addEventListener(
    "pointermove",
    (e) => {
      const [x, y] = point(e);
      if (drag && e.pointerId === drag.id) {
        const f = 16 / Math.max(8, e.timeStamp - drag.time);
        if (!drag.book) phase += ((x - drag.x) / W) * 0.4;
        drag.moved ||= Math.hypot(x - drag.startX, y - drag.startY) >= 6;
        Object.assign(drag, {
          vx: Math.max(-65, Math.min(65, (x - drag.x) * f)),
          vy: Math.max(-65, Math.min(65, (y - drag.y) * f)),
          x,
          y,
          time: e.timeStamp,
        });
        return;
      }
      if (e.pointerType !== "mouse" || prev) return;
      mx = x;
      my = y;
      hover = (e.target as HTMLElement).closest(".orb-book");
      if (!hover) {
        hide();
        return;
      }
      tip.textContent = hover.getAttribute("aria-label");
      tip.hidden = false;
      tip.style.left =
        Math.max(8, Math.min(x + 14, W - tip.offsetWidth - 8)) + "px";
      tip.style.top = e.clientY - room.getBoundingClientRect().top + 18 + "px";
    },
    opts,
  );
  room.addEventListener(
    "pointerleave",
    () => {
      mx = my = -1;
      hide();
    },
    opts,
  );
  let suppressed = -1;
  function end(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return;
    if (drag.book && drag.moved) {
      suppressed = e.timeStamp;
      drag.book.v[0] = drag.vx * 60;
      drag.book.v[1] = drag.vy * 60;
      if (e.type === "pointerup")
        toast(
          ["¡Buen tiro!", "Siempre vuelve", "Gravedad opcional"][
            Math.floor(Math.random() * 3)
          ],
        );
    }
    drag = null;
  }
  stage.addEventListener("pointerup", end, opts);
  stage.addEventListener("pointercancel", end, opts);
  stage.addEventListener(
    "click",
    (e) => {
      if (e.detail && e.timeStamp - suppressed < 350) e.stopPropagation();
    },
    { ...opts, capture: true },
  );
  room.addEventListener(
    "wheel",
    (e) => {
      spin += Math.min(200, Math.max(-200, e.deltaY + e.deltaX)) * 0.00009;
    },
    { ...opts, passive: true },
  );
  room.addEventListener(
    "shuffle",
    () => {
      phase += 0.35;
      for (const b of books) {
        b.tilt = Math.random() * 36 - 18;
        b.v[5] = b.tilt * 24;
        b.v[2] = 650;
      }
    },
    opts,
  );
  return () => {
    controller.abort();
    resize.disconnect();
    mutation.disconnect();
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}

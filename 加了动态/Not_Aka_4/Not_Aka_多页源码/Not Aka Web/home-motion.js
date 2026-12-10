(() => {
  "use strict";

  const hero = document.querySelector(".resonance-hero");
  if (!hero) return;

  const stage = hero.querySelector(".hero-stage");
  const photo = stage.querySelector("img");
  const field = hero.querySelector(".resonance-field");
  const context = field.getContext("2d");
  const litPhoto = document.createElement("canvas");
  const texture = context && litPhoto.getContext("2d");
  const controls = hero.querySelector(".resonance-controls");
  const voices = [...controls.querySelectorAll("[data-voice]")];
  const pause = controls.querySelector(".resonance-toggle");
  const meter = [...controls.querySelectorAll(".resonance-meter i")];
  const header = document.querySelector(".site-header");
  const repair = document.querySelector(".repair-feature .feature-media");
  const sections = [...document.querySelectorAll(".score-section")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const compact = matchMedia("(max-width: 51rem)");
  const stillPreview = new URLSearchParams(location.search).get("motion") === "still" ||
    document.documentElement.classList.contains("hallmark-shot");
  const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
  const mix = (from, to, progress) => from + (to - from) * progress;
  const smooth = value => value * value * (3 - 2 * value);

  // Positions refer to the actual instruments in each crop of the showroom.
  const instruments = [
    { id: "strings", wide: [.502, .473], narrow: [.145, .472], color: [245, 185, 123], pace: .92, spread: .94 },
    { id: "air", wide: [.655, .515], narrow: [.398, .512], color: [157, 218, 208], pace: .65, spread: 1.07 },
    { id: "keys", wide: [.825, .436], narrow: [.695, .438], color: [242, 181, 179], pace: 1.10, spread: 1.20 }
  ];
  const light = instruments.map((instrument, index) => ({ weight: Number(index === 0), velocity: 0 }));

  let selected = "strings";
  let paused = false;
  let visible = true;
  let frame = 0;
  let lastTime = 0;
  let phase = .62;
  let opening = 0;
  let dirty = true;
  let geometry;
  let sectionGeometry = [];
  let stageView;
  let accent = "";

  function still() {
    return stillPreview || reduce.matches;
  }

  function advance(delta) {
    const damping = 4.35;
    const decay = Math.exp(-delta * damping);
    light.forEach((channel, index) => {
      const target = Number(instruments[index].id === selected);
      const distance = channel.weight - target;
      const correction = channel.velocity + damping * distance;
      channel.weight = target + (distance + correction * delta) * decay;
      channel.velocity = (channel.velocity - damping * correction * delta) * decay;
    });
    // Advance one shared phase. Changing tempo only changes future motion.
    phase += blended(instrument => instrument.pace) * delta;
    opening = Math.min(1.85, opening + delta);
  }

  function placeStaticLight() {
    light.forEach((channel, index) => {
      channel.weight = Number(instruments[index].id === selected);
      channel.velocity = 0;
    });
    opening = 1.85;
  }

  function blended(getValue) {
    return instruments.reduce((value, instrument, index) => value + getValue(instrument) * light[index].weight, 0);
  }

  function phrasing(position) {
    const pluck = (.5 + .5 * Math.sin(position * 1.8 + .47)) ** 3;
    const sustained = .5 + .5 * Math.sin(position * .80 + .83);
    const chord = .62 * ((.5 + .5 * Math.cos(position * 2.05)) ** 3) +
      .38 * ((.5 + .5 * Math.cos(position * 2.05 - 1.34)) ** 4);
    return clamp(pluck * light[0].weight + sustained * light[1].weight + chord * light[2].weight);
  }

  function invalidate() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(render);
  }

  function measureLight(rect) {
    if (!texture || !photo.complete || !photo.naturalWidth || !rect.width || !rect.height) return;
    const { width, height } = rect;
    const source = photo.currentSrc;
    const raster = Math.min(devicePixelRatio || 1, 1.2, Math.sqrt(1_100_000 / (width * height)));
    const position = getComputedStyle(photo).objectPosition;
    if (stageView?.source === source && stageView.width === width && stageView.height === height &&
        stageView.raster === raster && stageView.position === position) return;

    const [alignX, alignY] = position.split(" ").map(value => parseFloat(value) / 100);
    const cover = Math.max(width / photo.naturalWidth, height / photo.naturalHeight);
    const imageWidth = photo.naturalWidth * cover;
    const imageHeight = photo.naturalHeight * cover;
    const x = (width - imageWidth) * alignX;
    const y = (height - imageHeight) * alignY;

    field.width = litPhoto.width = Math.max(1, Math.round(width * raster));
    field.height = litPhoto.height = Math.max(1, Math.round(height * raster));
    const scaleX = field.width / width;
    const scaleY = field.height / height;
    context.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    texture.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    texture.filter = "brightness(1.72) saturate(.86)";
    texture.drawImage(photo, x, y, imageWidth, imageHeight);

    stageView = {
      width, height, raster, position, source, x, y, imageWidth, imageHeight,
      narrow: source.includes("showroom-mobile")
    };
    hero.dataset.drawing = "true";
    controls.hidden = false;
  }

  function measure() {
    const rect = hero.getBoundingClientRect();
    geometry = { height: rect.height, heroTop: rect.top + scrollY };
    measureLight(stage.getBoundingClientRect());
    sectionGeometry = sections.map(element => {
      const bounds = element.getBoundingClientRect();
      return { element, top: bounds.top + scrollY, height: bounds.height };
    });
    updateScroll();
    dirty = true;
    invalidate();
  }


  function updateScroll() {
    if (!geometry) return;
    const y = scrollY;
    const view = innerHeight;
    const inHero = clamp((y - geometry.heroTop + 8) / geometry.height);
    const maximum = document.documentElement.scrollHeight - view;
    const calm = still();
    header.dataset.overContent = String(y > 24);
    if (!calm) {
      header.style.setProperty("--page-progress", maximum > 0 ? clamp(y / maximum).toFixed(3) : "0");
      hero.style.setProperty("--stage-travel", (inHero * (compact.matches ? 12 : 26)).toFixed(2) + "px");
      hero.style.setProperty("--stage-scale", (1.028 + inHero * .045).toFixed(3));
    }
    for (const { element, top, height } of sectionGeometry) {
      const progress = clamp((y + view * .89 - top) / Math.min(view * .61, height));
      const sweep = calm ? .68 : mix(.12, 1, smooth(progress));
      element.style.setProperty("--score-spread", sweep.toFixed(3));
      element.style.setProperty("--score-fade", (calm ? .57 : mix(.28, .76, progress)).toFixed(3));
      element.dataset.inScore = String(calm || progress > .22);
      if (repair && element.contains(repair) && !calm) {
        repair.style.setProperty("--repair-shift", mix(-8, 8, progress).toFixed(2) + "px");
        repair.style.setProperty("--repair-scale", "1.056");
      }
    }
  }

  function softEllipse(x, y, radiusX, radiusY, angle, rgb, opacity) {
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    context.scale(radiusX, radiusY);
    const falloff = context.createRadialGradient(0, 0, 0, 0, 0, 1);
    falloff.addColorStop(0, "rgba(" + rgb + "," + clamp(opacity) + ")");
    falloff.addColorStop(.36, "rgba(" + rgb + "," + clamp(opacity * .70) + ")");
    falloff.addColorStop(.74, "rgba(" + rgb + "," + clamp(opacity * .20) + ")");
    falloff.addColorStop(1, "rgba(" + rgb + ",0)");
    context.fillStyle = falloff;
    context.fillRect(-1, -1, 2, 2);
    context.restore();
  }

  function draw() {
    const { width, height, narrow, x, y, imageWidth, imageHeight } = stageView;
    const crop = narrow ? "narrow" : "wide";
    const entrance = 1 - smooth(opening / 1.85);
    const strength = phrasing(phase);
    const breadth = blended(instrument => instrument.spread);
    const color = [0, 1, 2].map(index => Math.round(clamp(blended(instrument => instrument.color[index]), 0, 255)));
    const tint = color.join(",");
    const drift = Math.sin(phase * .82) * (narrow ? .032 : .024);
    const horizontal = blended(instrument => instrument[crop][0]) + drift + entrance * .112;
    const vertical = blended(instrument => instrument[crop][1]) + .012 * Math.sin(phase * 1.18);
    const focusX = clamp(x + imageWidth * horizontal, width * .055, width * .94);
    const focusY = clamp(y + imageHeight * vertical, height * .2, height * .70);
    const floorX = focusX + height * .052;
    const floorY = clamp(y + imageHeight * .774, height * .71, height * .87);
    const radius = Math.min(width * (narrow ? .42 : .37), height * .34) * breadth;
    const power = .77 + .25 * strength - .20 * entrance;
    context.clearRect(0, 0, width, height);

    // Reveal the brighter exposure of the same photograph through one moving pool of light.
    context.globalCompositeOperation = "source-over";
    softEllipse(focusX, focusY, radius, height * .37, .23, "255,255,255", power);
    softEllipse(floorX, floorY, radius * 1.15, height * .15, .10, "255,255,255", power * .82);
    context.globalCompositeOperation = "source-in";
    context.drawImage(litPhoto, 0, 0, width, height);
    context.globalCompositeOperation = "screen";

    // The shaft, instrument wash, and reflection all follow the same spot.
    const fixtureX = focusX + height * .36;
    const fixtureY = -height * .07;
    const beamX = mix(fixtureX, focusX, .46);
    const beamY = mix(fixtureY, focusY, .46);
    const beamAngle = Math.atan2(floorY - fixtureY, floorX - fixtureX);
    softEllipse(beamX, beamY, height * .57, radius * .48, beamAngle, tint, power * .19);
    softEllipse(focusX, focusY, radius * .78, height * .31, .23, tint, power * .072);
    softEllipse(floorX, floorY, radius * 1.11, height * .063, .13, tint, power * .17);
    softEllipse(floorX + radius * .13, floorY + height * .043,
      radius * .41, height * .14, -.24, tint, power * .056);
    context.globalCompositeOperation = "source-over";

    if (accent !== tint) {
      accent = tint;
      controls.style.setProperty("--resonance", "rgb(" + tint + ")");
    }
    meter.forEach((bar, index) => {
      const level = .36 + .63 * phrasing(phase + index * .31);
      bar.style.setProperty("--meter", level.toFixed(3));
    });
  }

  function render(now) {
    frame = 0;
    if (!stageView || document.hidden) return;
    const playing = visible && !paused && !still();
    if (playing) {
      const delta = lastTime ? Math.min((now - lastTime) / 1000, .05) : 0;
      lastTime = now;
      advance(delta);
    } else {
      lastTime = 0;
    }
    if (playing || dirty) draw();
    dirty = false;
    if (playing) invalidate();
  }

  function updatePreference() {
    document.body.dataset.motionMode = still() ? "still" : "live";
    if (still()) {
      delete hero.dataset.overture;
      placeStaticLight();
      for (const image of document.querySelectorAll(".score-section img")) {
        image.getAnimations().forEach(animation => animation.cancel());
      }
    }
    measure();
  }

  if (texture) {
    stage.append(field);
    if (!still()) {
      hero.dataset.overture = "true";
      hero.querySelector(".hero-line:nth-of-type(2) > span").addEventListener("animationend", () => {
        delete hero.dataset.overture;
      }, { once: true });
    }
    for (const button of voices) {
      button.addEventListener("click", () => {
        if (selected === button.dataset.voice) return;
        selected = button.dataset.voice;
        hero.dataset.sound = selected;
        for (const voice of voices) voice.setAttribute("aria-pressed", String(voice === button));
        if (paused || still()) placeStaticLight();
        dirty = true;
        invalidate();
      });
    }
    pause.addEventListener("click", () => {
      paused = !paused;
      if (paused) delete hero.dataset.overture;
      pause.setAttribute("aria-pressed", String(paused));
      pause.title = paused ? "ステージ演出を再開" : "ステージ演出を一時停止";
      lastTime = 0;
      invalidate();
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        lastTime = 0;
        if (visible) invalidate();
      }, { threshold: .025 }).observe(hero);
    }
  }


  if ("IntersectionObserver" in window && Element.prototype.animate) {
    const arrivals = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        arrivals.unobserve(entry.target);
        if (still()) continue;
        const images = entry.target.querySelectorAll(".family-link img, .product-plate img, .feature-photo");
        images.forEach((image, index) => {
          image.animate([{ clipPath: "inset(4% 0% 8% 0%)" }, { clipPath: "inset(0)" }], {
            delay: Math.min(index, 4) * 62, duration: 630, easing: "cubic-bezier(.21,.65,.28,1)", fill: "backwards"
          });
        });
      }
    }, { threshold: .16 });
    sections.forEach(section => arrivals.observe(section));
  }

  let scrollFrame = 0;
  window.addEventListener("scroll", () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      updateScroll();
    });
  }, { passive: true });
  window.addEventListener("resize", measure, { passive: true });
  window.addEventListener("pageshow", measure);
  document.addEventListener("visibilitychange", () => {
    lastTime = 0;
    if (document.hidden) cancelAnimationFrame(frame);
    frame = 0;
    if (!document.hidden) invalidate();
  });
  reduce.addEventListener("change", updatePreference);
  photo.addEventListener("load", measure);
  document.fonts?.ready.then(measure);
  if ("ResizeObserver" in window) new ResizeObserver(measure).observe(hero);
  updatePreference();
})();


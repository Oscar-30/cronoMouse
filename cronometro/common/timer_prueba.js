class TimerPruebaClass {
  constructor() {
    this.enMarcha = false;
    this.inicioMs = null;
    this.duracionMs = 0;
    this.intervalo = null;
    this.minInicial = 0;
    this.segInicial = 0;
  }

  init() {
    window.addEventListener("DOMContentLoaded", () => {
      const data = this.leerDuracionDesdeInputs();
      if(data) {
        this.minInicial = data.min;
        this.segInicial = data.seg;
        this.duracionMs = data.totalMs;
        this.actualizarDisplay();
      }
    });
  }

  clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  leerDuracionDesdeInputs() {
    const minEl = document.getElementById("minutosPrueba");
    const segEl = document.getElementById("segundosPrueba");
    
    if (!minEl || !segEl) return null;

    let min = parseInt((minEl.value || "0").replace(/\D/g, ""), 10);
    let seg = parseInt((segEl.value || "0").replace(/\D/g, ""), 10);

    if (Number.isNaN(min)) min = 0;
    if (Number.isNaN(seg)) seg = 0;

    min = this.clamp(min, 0, 60);
    seg = this.clamp(seg, 0, 59);

    minEl.value = String(min).padStart(2, "0");
    segEl.value = String(seg).padStart(2, "0");

    return { min, seg, totalMs: (min * 60 + seg) * 1000 };
  }

  formatearMMSS(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  tiempoRestanteMs() {
    if (!this.enMarcha || this.inicioMs === null) return this.duracionMs;
    const transcurrido = Date.now() - this.inicioMs;
    return Math.max(0, this.duracionMs - transcurrido);
  }

  actualizarDisplay() {
    const el = document.getElementById("tiempoPrueba");
    if (el) {
      el.innerText = this.formatearMMSS(this.tiempoRestanteMs());
    }
  }

  iniciar() {
    const data = this.leerDuracionDesdeInputs();
    if (!data) return;

    this.minInicial = data.min;
    this.segInicial = data.seg;
    this.duracionMs = data.totalMs;

    if (this.duracionMs <= 0) {
      alert("Pon un tiempo mayor que 0.");
      return;
    }

    this.enMarcha = true;
    this.inicioMs = Date.now();

    if (this.intervalo) clearInterval(this.intervalo);
    this.intervalo = setInterval(() => {
      this.actualizarDisplay();

      if (this.tiempoRestanteMs() === 0) {
        clearInterval(this.intervalo);
        this.intervalo = null;
        this.enMarcha = false;
        
        if (typeof window.detener === "function") {
          window.detener();
        }
        
        alert("¡Fin de la prueba!");
      }
    }, 200);

    this.actualizarDisplay();
  }

  restablecer() {
    if (this.intervalo) clearInterval(this.intervalo);
    this.intervalo = null;
    this.enMarcha = false;
    this.inicioMs = null;

    const minEl = document.getElementById("minutosPrueba");
    const segEl = document.getElementById("segundosPrueba");
    if (minEl && segEl) {
      minEl.value = String(this.minInicial).padStart(2, "0");
      segEl.value = String(this.segInicial).padStart(2, "0");
    }
    this.duracionMs = (this.minInicial * 60 + this.segInicial) * 1000;
    this.actualizarDisplay();
  }

  step(tipo, delta) {
    const minEl = document.getElementById("minutosPrueba");
    const segEl = document.getElementById("segundosPrueba");
    if (!minEl || !segEl) return;

    const data = this.leerDuracionDesdeInputs();
    let min = data.min;
    let seg = data.seg;

    if (tipo === "min") min += delta;
    if (tipo === "seg") seg += delta;

    min = this.clamp(min, 0, 60);
    seg = this.clamp(seg, 0, 59);

    minEl.value = String(min).padStart(2, "0");
    segEl.value = String(seg).padStart(2, "0");
  }
}

const TimerPrueba = new TimerPruebaClass();
TimerPrueba.init();

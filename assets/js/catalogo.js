class ServiceCatalogState {
  constructor(services) {
    this.services = services;
    this.selectedNames = new Set();
    this.category = "Todos";
    this.search = "";
    this.sort = "name";
  }

  get visibleServices() {
    const query = this.search.trim().toLocaleLowerCase("pt-BR");
    const visible = this.services
      .filter((service) => service.name.toLocaleLowerCase("pt-BR").includes(query))
      .filter((service) => this.category === "Todos" || service.category === this.category);

    if (this.sort === "price") {
      return visible.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name, "pt-BR"));
    }

    if (this.sort === "duration") {
      return visible.sort((a, b) => a.duration - b.duration || a.name.localeCompare(b.name, "pt-BR"));
    }

    return visible.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  }

  get selectedServices() {
    return this.services.filter((service) => this.selectedNames.has(service.name));
  }

  toggle(serviceName) {
    if (this.selectedNames.has(serviceName)) {
      this.selectedNames.delete(serviceName);
    } else {
      this.selectedNames.add(serviceName);
    }
  }

  get summary() {
    return this.selectedServices.reduce(
      (summary, service) => ({
        count: summary.count + 1,
        total: summary.total + service.price,
        duration: summary.duration + service.duration
      }),
      { count: 0, total: 0, duration: 0 }
    );
  }
}

class CatalogRenderer {
  constructor(state, elements, moneyFormatter) {
    this.state = state;
    this.elements = elements;
    this.moneyFormatter = moneyFormatter;
  }

  render() {
    this.renderServices();
    this.renderSummary();
  }

  renderServices() {
    const services = this.state.visibleServices;
    this.elements.services.replaceChildren();

    if (services.length === 0) {
      const emptyState = document.createElement("p");
      emptyState.className = "empty-state";
      emptyState.textContent = "Nenhum serviço encontrado. Tente outra pesquisa.";
      this.elements.services.append(emptyState);
      return;
    }

    services.forEach((service) => this.elements.services.append(this.createServiceCard(service)));
  }

  createServiceCard(service) {
    const selected = this.state.selectedNames.has(service.name);
    const card = document.createElement("article");
    card.className = `service${selected ? " selected" : ""}`;

    const title = document.createElement("h2");
    title.textContent = service.name;

    const price = document.createElement("div");
    price.className = "price";
    price.textContent = this.moneyFormatter.format(service.price);

    const duration = document.createElement("div");
    duration.className = "duration";
    duration.textContent = `◷ ${service.duration} minutos`;

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = selected ? "✓ Selecionado" : "+ Adicionar serviço";
    button.setAttribute("aria-pressed", String(selected));
    button.addEventListener("click", () => {
      this.state.toggle(service.name);
      this.render();
    });

    card.append(title, price, duration, button);
    return card;
  }

  renderSummary() {
    const summary = this.state.summary;
    const countLabel = summary.count === 1 ? "serviço selecionado" : "serviços selecionados";
    this.elements.count.textContent = `${summary.count} ${countLabel}`;
    this.elements.total.textContent = this.moneyFormatter.format(summary.total);
    this.elements.time.textContent = `Tempo estimado: ${summary.duration} min`;
  }
}

class WhatsAppScheduler {
  constructor(phone, moneyFormatter) {
    this.phone = phone;
    this.moneyFormatter = moneyFormatter;
  }

  open(services) {
    if (services.length === 0) {
      return false;
    }

    if (!/^\d{12,13}$/.test(this.phone)) {
      return false;
    }

    const total = services.reduce((sum, service) => sum + service.price, 0);
    const duration = services.reduce((sum, service) => sum + service.duration, 0);
    const message = [
      "Olá! Vim pelo catálogo da Voss Barbearia.",
      "",
      ...services.map((service) => `${service.name} - ${this.moneyFormatter.format(service.price)} (${service.duration} min)`),
      "",
      `Total: ${this.moneyFormatter.format(total)}`,
      `Tempo estimado: ${duration} min`,
      "",
      "Gostaria de solicitar um agendamento!"
    ].join("\n");

    const url = `https://wa.me/${this.phone}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    return true;
  }
}

class ServiceCatalogApp {
  static services = [
    { name: "Barba Express", price: 25, duration: 20, category: "Barba" },
    { name: "Barboterapia", price: 40, duration: 30, category: "Barba" },
    { name: "Bigode", price: 5, duration: 15, category: "Barba" },
    { name: "Camuflagem", price: 35, duration: 15, category: "Cabelo" },
    { name: "Cavanhaque", price: 18, duration: 15, category: "Barba" },
    { name: "Corte na máquina e na tesoura", price: 48, duration: 30, category: "Cabelo" },
    { name: "Depilação de Nariz", price: 20, duration: 15, category: "Estética" },
    { name: "Depilação de Orelha", price: 20, duration: 15, category: "Estética" },
    { name: "Desenho", price: 5, duration: 15, category: "Cabelo" },
    { name: "Esfoliação Completa", price: 35, duration: 15, category: "Estética" },
    { name: "Hidratação", price: 35, duration: 15, category: "Cabelo" },
    { name: "Luzes", price: 120, duration: 60, category: "Cabelo" },
    { name: "Máscara Preta", price: 25, duration: 15, category: "Estética" },
    { name: "Matização", price: 20, duration: 15, category: "Cabelo" },
    { name: "Pezinho", price: 13, duration: 15, category: "Cabelo" },
    { name: "Pigmentação", price: 20, duration: 15, category: "Barba" },
    { name: "Platinado", price: 160, duration: 60, category: "Cabelo" },
    { name: "Relaxamento", price: 60, duration: 45, category: "Cabelo" },
    { name: "Risco na Sobrancelha", price: 3, duration: 5, category: "Estética" },
    { name: "Selagem", price: 110, duration: 60, category: "Cabelo" },
    { name: "Sobrancelha", price: 15, duration: 15, category: "Estética" }
  ];

  constructor(documentRef = document) {
    this.document = documentRef;
    this.moneyFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
    this.state = new ServiceCatalogState(ServiceCatalogApp.services);
    this.elements = {
      search: this.document.getElementById("search"),
      sort: this.document.getElementById("sort"),
      filters: this.document.getElementById("filters"),
      services: this.document.getElementById("services"),
      count: this.document.getElementById("count"),
      total: this.document.getElementById("total"),
      time: this.document.getElementById("time"),
      schedule: this.document.getElementById("schedule"),
      notice: this.document.getElementById("notice")
    };
    this.renderer = new CatalogRenderer(this.state, this.elements, this.moneyFormatter);
    this.scheduler = new WhatsAppScheduler("5532998240388", this.moneyFormatter);
  }

  init() {
    this.bindEvents();
    this.renderer.render();
  }

  bindEvents() {
    this.elements.search.addEventListener("input", (event) => {
      this.state.search = event.target.value;
      this.renderer.render();
    });

    this.elements.sort.addEventListener("change", (event) => {
      this.state.sort = event.target.value;
      this.renderer.render();
    });

    this.elements.filters.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-category]");
      if (!button) return;

      this.state.category = button.dataset.category;
      this.elements.filters.querySelectorAll("button[data-category]").forEach((filterButton) => {
        const active = filterButton === button;
        filterButton.classList.toggle("active", active);
        filterButton.setAttribute("aria-pressed", String(active));
      });
      this.renderer.render();
    });

    this.elements.schedule.addEventListener("click", () => {
      this.elements.notice.textContent = "";
      if (this.state.selectedServices.length === 0) {
        this.elements.notice.textContent = "Selecione pelo menos um serviço para solicitar o agendamento.";
        return;
      }

      if (!this.scheduler.open(this.state.selectedServices)) {
        this.elements.notice.textContent = "O WhatsApp ainda não está configurado.";
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", () => new ServiceCatalogApp().init());

/**
 * EM — Ezequiel Marques | Desenvolvimento Web
 * Configuração pública centralizada do website.
 *
 * IMPORTANTE DE SEGURANÇA:
 * Nunca insira chaves privadas, senhas, tokens secretos ou credenciais de API neste arquivo.
 * Todos os valores aqui são públicos no navegador.
 */

// Chaves de configuração das avaliações reais do Google (deixe vazio enquanto não integrar)
export const GOOGLE_REVIEW_URL = "";
export const GOOGLE_BUSINESS_URL = "";
export const GOOGLE_PLACE_ID = "";
export const GOOGLE_REVIEWS_WIDGET_ID = "";
export const GOOGLE_REVIEWS_PROVIDER = ""; // Opções: "", "manual", "trustindex", "elfsight"

export const CONFIG = {
  business: {
    name: "Ezequiel Marques",
    brand: "EM",
    description: "Desenvolvimento Web",
    city: "Porto Alegre - RS",
    coverage: "Atendimento para todo o Brasil",
    domain: "ezequielmarques.com.br",
    email: "" // Ex.: "contato@ezequielmarques.com.br" (quando configurado, aparece automaticamente em Contato e Rodapé)
  },

  whatsapp: {
    number: "5551992582525",
    displayNumber: "(51) 99258-2525",
    enabled: true,
    chatEnabled: true,
    quoteAssistantEnabled: true,
    timezone: "America/Sao_Paulo",
    /**
     * Exemplo para ativar horário comercial configurável:
     * businessHours: {
     *   days: [1, 2, 3, 4, 5], // 0 = Domingo, 1 = Segunda ... 6 = Sábado
     *   start: "09:00",
     *   end: "18:00",
     *   openMessage: "Estamos dentro do horário de atendimento comercial.",
     *   closedMessage: "Você pode enviar sua mensagem normalmente. Responderei assim que possível."
     * }
     * Enquanto permanecer null, o site exibe apenas uma mensagem neutra de atendimento.
     */
    businessHours: null,
    neutralHoursMessage: "Envie sua mensagem pelo WhatsApp. Responderei assim que possível."
  },

  social: {
    instagram: "https://www.instagram.com/ezequiel.marquesc/",
    instagramHandle: "@ezequiel.marquesc",
    github: "https://github.com/ezequielmdev"
  },

  google: {
    reviewUrl: GOOGLE_REVIEW_URL,
    businessUrl: GOOGLE_BUSINESS_URL,
    placeId: GOOGLE_PLACE_ID,
    reviewsWidgetId: GOOGLE_REVIEWS_WIDGET_ID,
    reviewsProvider: GOOGLE_REVIEWS_PROVIDER
  },

  pricing: {
    monthlyStartingPrice: 150, // Plano Mensal: R$ 150/mês (atualize quando quiser); demais planos sob consulta no WhatsApp
    currency: "BRL",
    locale: "pt-BR"
  },

  analytics: {
    enabled: false,
    measurementId: "", // Ex.: "G-XXXXXXXXXX" para Google Analytics 4
    gtmId: ""          // Ex.: "GTM-XXXXXXX" para Google Tag Manager (opcional)
  },

  /**
   * Pontos de extensão preparados para evolução futura (não obrigatórios na versão estática):
   * - WhatsApp Business Platform oficial
   * - CRM / Backend seguro / Tickets
   */
  integrations: {
    crmWebhookUrl: "",
    supportPortalUrl: ""
  }
};

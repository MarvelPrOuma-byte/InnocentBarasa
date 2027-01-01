export function createWhatsAppUrl(baseUrl: string, message: string): string {
  return `${baseUrl}?text=${encodeURIComponent(message)}`;
}

export function createServiceWhatsAppMessage(serviceTitle: string): string {
  return `Hello Innocent Barasa, I am interested in your ${serviceTitle} services.\nI would like to discuss a project.`;
}

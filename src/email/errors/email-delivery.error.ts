export class EmailDeliveryError extends Error {

  constructor(provider: string, reason: string) {
    super(`Falha ao enviar e-mail pelo provedor ${provider}: ${reason}`);
    this.name = EmailDeliveryError.name;
  }
}

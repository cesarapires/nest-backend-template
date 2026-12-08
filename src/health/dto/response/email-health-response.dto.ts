export class EmailHealthResponseDto {

  public readonly sentTo: string;

  public readonly deliveredTo: string;

  public readonly provider: string;

  constructor(sentTo: string, deliveredTo: string, provider: string) {
    this.sentTo = sentTo;
    this.deliveredTo = deliveredTo;
    this.provider = provider;
  }
}

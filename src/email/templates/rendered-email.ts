export class RenderedEmail {

  constructor(
    public readonly subject: string,
    public readonly html: string,
    public readonly text: string,
  ) {}
}

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Injectable } from '@nestjs/common';
import Handlebars from 'handlebars';
import { EmailConfig } from '@/email/email.config.js';
import type { EmailTemplateName } from './email-template-name.js';
import type { EmailTemplates } from './email-templates.js';
import { RenderedEmail } from './rendered-email.js';

@Injectable()
export class EmailTemplateRenderer {

  private static readonly TEMPLATES_DIRECTORY = import.meta.dirname;

  private static readonly LAYOUT_FILE = 'layout.hbs';

  private readonly handlebars = Handlebars.create();

  private readonly cache = new Map<string, Handlebars.TemplateDelegate>();

  public render<T extends EmailTemplateName>(template: T, data: EmailTemplates[T]): RenderedEmail {
    const subject = this.compile(join(template, 'subject.hbs'))(data).trim();
    const preview = this.compile(join(template, 'preview.hbs'))(data).trim();
    const content = this.compile(join(template, 'html.hbs'))(data);
    const html = this.compile(EmailTemplateRenderer.LAYOUT_FILE)({ subject, preview, content, brandName: EmailConfig.BRAND_NAME });
    const text = this.compile(join(template, 'text.hbs'))(data);

    return new RenderedEmail(subject, html, text);
  }

  private compile(relativePath: string): Handlebars.TemplateDelegate {
    const cached = this.cache.get(relativePath);

    if (cached) {
      return cached;
    }

    const path = join(EmailTemplateRenderer.TEMPLATES_DIRECTORY, relativePath);

    if (!existsSync(path)) {
      throw new Error(`Template de e-mail não encontrado: ${relativePath}`);
    }

    const compiled = this.handlebars.compile(readFileSync(path, 'utf8'), { strict: true });
    this.cache.set(relativePath, compiled);

    return compiled;
  }
}
